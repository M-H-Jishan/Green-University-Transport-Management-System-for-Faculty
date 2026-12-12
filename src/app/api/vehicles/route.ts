import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { auth } from "@/auth"

export async function GET(req: NextRequest) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { searchParams } = req.nextUrl
  const typeSlug = searchParams.get("typeSlug")
  const status = searchParams.get("status")

  const vehicles = await prisma.vehicle.findMany({
    where: {
      isActive: true,
      ...(status ? { status: status as "AVAILABLE" | "PENDING" | "RESERVED" } : {}),
      ...(typeSlug ? { vehicleType: { slug: typeSlug } } : {}),
    },
    include: {
      vehicleType: true,
      bookings: {
        where: { status: { in: ["PENDING", "APPROVED"] } },
        include: { user: { select: { name: true, email: true } }, route: true },
        orderBy: { requestedAt: "desc" },
        take: 1,
      },
    },
    orderBy: { vehicleId: "asc" },
  })

  return NextResponse.json(vehicles)
}

export async function POST(req: Request) {
  const session = await auth()
  if (!session || session.user.role !== "ADMIN")
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })

  const body = await req.json()
  const { vehicleId, vehicleTypeId, currentLat, currentLng } = body

  const vehicle = await prisma.vehicle.create({
    data: {
      vehicleId,
      vehicleTypeId,
      status: "AVAILABLE",
      currentLat: currentLat ?? null,
      currentLng: currentLng ?? null,
    },
    include: { vehicleType: true },
  })
  return NextResponse.json(vehicle, { status: 201 })
}
