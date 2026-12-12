import { NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { auth } from "@/auth"

export async function GET() {
  const session = await auth()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const types = await prisma.vehicleType.findMany({
    include: {
      vehicles: {
        where: { isActive: true },
        select: { status: true },
      },
    },
    orderBy: { name: "asc" },
  })

  return NextResponse.json(types)
}

export async function POST(req: Request) {
  const session = await auth()
  if (!session || session.user.role !== "ADMIN")
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })

  const body = await req.json()
  const { name, slug, totalSeats, layoutConfig, description, icon } = body

  const type = await prisma.vehicleType.create({
    data: { name, slug, totalSeats, layoutConfig, description, icon },
  })
  return NextResponse.json(type, { status: 201 })
}
