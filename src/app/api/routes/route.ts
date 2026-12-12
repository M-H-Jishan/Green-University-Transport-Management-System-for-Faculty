import { NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { auth } from "@/auth"

export async function GET() {
  const session = await auth()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const routes = await prisma.route.findMany({ orderBy: { name: "asc" } })
  return NextResponse.json(routes)
}

export async function POST(req: Request) {
  const session = await auth()
  if (!session || session.user.role !== "ADMIN")
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })

  const body = await req.json()
  const route = await prisma.route.create({ data: { name: body.name, stops: body.stops ?? [] } })
  return NextResponse.json(route, { status: 201 })
}

export async function DELETE(req: Request) {
  const session = await auth()
  if (!session || session.user.role !== "ADMIN")
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })

  const { id } = await req.json()
  await prisma.route.delete({ where: { id } })
  return NextResponse.json({ success: true })
}
