import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { auth } from "@/auth"

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { id } = await params
  const body = await req.json()
  const { status, notes } = body

  const booking = await prisma.booking.findUnique({
    where: { id },
    include: { vehicle: true },
  })
  if (!booking) return NextResponse.json({ error: "Booking not found" }, { status: 404 })

  const isAdmin = session.user.role === "ADMIN"
  const isOwner = booking.userId === session.user.id

  if (!isAdmin && !isOwner)
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })

  if (status && !isAdmin)
    return NextResponse.json({ error: "Only admin can change status" }, { status: 403 })

  const updated = await prisma.booking.update({
    where: { id },
    data: {
      ...(status ? { status } : {}),
      ...(notes !== undefined ? { notes } : {}),
      ...(status === "APPROVED" || status === "REJECTED"
        ? {
            approvedById: session.user.id,
            approvedAt: new Date(),
          }
        : {}),
    },
    include: {
      vehicle: { include: { vehicleType: true } },
      user: { select: { id: true, name: true, email: true } },
      route: true,
    },
  })

  let vehicleStatus: "AVAILABLE" | "PENDING" | "RESERVED" | undefined
  if (status === "APPROVED") vehicleStatus = "RESERVED"
  else if (status === "REJECTED" || status === "CANCELLED") vehicleStatus = "AVAILABLE"

  if (vehicleStatus) {
    await prisma.vehicle.update({
      where: { id: booking.vehicleId },
      data: { status: vehicleStatus },
    })
  }

  return NextResponse.json(updated)
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { id } = await params
  const booking = await prisma.booking.findUnique({ where: { id } })
  if (!booking) return NextResponse.json({ error: "Not found" }, { status: 404 })

  if (booking.userId !== session.user.id && session.user.role !== "ADMIN")
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })

  await prisma.booking.update({ where: { id }, data: { status: "CANCELLED" } })
  if (booking.status === "PENDING") {
    await prisma.vehicle.update({
      where: { id: booking.vehicleId },
      data: { status: "AVAILABLE" },
    })
  }
  return NextResponse.json({ success: true })
}
