import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { auth } from "@/auth"

export async function GET(req: NextRequest) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { searchParams } = req.nextUrl
  const status = searchParams.get("status")
  const userId = searchParams.get("userId")
  const adminAll = searchParams.get("all") === "true"

  const isAdmin = session.user.role === "ADMIN"

  const bookings = await prisma.booking.findMany({
    where: {
      ...(adminAll && isAdmin ? {} : { userId: session.user.id }),
      ...(userId && isAdmin ? { userId } : {}),
      ...(status ? { status: status as "PENDING" | "APPROVED" | "REJECTED" | "CANCELLED" } : {}),
    },
    include: {
      vehicle: { include: { vehicleType: true } },
      user: { select: { id: true, name: true, email: true } },
      route: true,
      approvedBy: { select: { id: true, name: true } },
    },
    orderBy: { requestedAt: "desc" },
  })

  return NextResponse.json(bookings)
}

export async function POST(req: Request) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const body = await req.json()
  const {
    vehicleId,
    bookingDate,
    startTime,
    endTime,
    seatsRequested,
    seatsBooked,
    routeId,
    routeText,
    notes,
  } = body

  const vehicle = await prisma.vehicle.findUnique({ where: { id: vehicleId } })
  if (!vehicle) return NextResponse.json({ error: "Vehicle not found" }, { status: 404 })

  // Check for seat conflicts with existing PENDING/APPROVED bookings
  const existingBookings = await prisma.booking.findMany({
    where: { vehicleId, status: { in: ["PENDING", "APPROVED"] } },
    select: { seatsBooked: true, bookingDate: true, startTime: true, endTime: true, routeText: true, routeId: true },
  })

  const allBookedSeats = existingBookings.flatMap((b) => b.seatsBooked as string[])
  const requestedSeats = (seatsBooked ?? []) as string[]
  const conflicts = requestedSeats.filter((s) => allBookedSeats.includes(s))

  if (conflicts.length > 0) {
    return NextResponse.json(
      { error: `Seats already booked: ${conflicts.join(", ")}` },
      { status: 409 }
    )
  }

  // For partial bookings (joining an existing reservation), use the existing booking's info
  let finalBookingDate = bookingDate
  let finalStartTime = startTime ?? "08:00"
  let finalEndTime = endTime ?? "16:00"
  let finalRouteText = routeText ?? null
  let finalRouteId = routeId ?? null

  if (allBookedSeats.length > 0 && !bookingDate && existingBookings.length > 0) {
    const ref = existingBookings[0]
    finalBookingDate = ref.bookingDate.toISOString().split("T")[0]
    finalStartTime = ref.startTime
    finalEndTime = ref.endTime
    finalRouteText = ref.routeText
    finalRouteId = ref.routeId
  }

  const booking = await prisma.booking.create({
    data: {
      vehicleId,
      userId: session.user.id,
      bookingDate: new Date(finalBookingDate),
      startTime: finalStartTime,
      endTime: finalEndTime,
      seatsRequested,
      seatsBooked: requestedSeats,
      routeId: finalRouteId,
      routeText: finalRouteText,
      notes: notes ?? null,
      status: "PENDING",
    },
    include: {
      vehicle: { include: { vehicleType: true } },
      route: true,
    },
  })

  await prisma.vehicle.update({
    where: { id: vehicleId },
    data: { status: "PENDING" },
  })

  return NextResponse.json(booking, { status: 201 })
}
