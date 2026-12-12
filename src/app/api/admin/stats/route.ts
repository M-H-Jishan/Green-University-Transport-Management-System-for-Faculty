import { NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { auth } from "@/auth"

export async function GET() {
  const session = await auth()
  if (!session || session.user.role !== "ADMIN")
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })

  const [
    totalVehicles,
    activeVehicles,
    pendingBookings,
    approvedBookings,
    totalUsers,
    totalRoutes,
    vehiclesByStatus,
  ] = await Promise.all([
    prisma.vehicle.count({ where: { isActive: true } }),
    prisma.vehicle.count({ where: { isActive: true, status: "AVAILABLE" } }),
    prisma.booking.count({ where: { status: "PENDING" } }),
    prisma.booking.count({ where: { status: "APPROVED" } }),
    prisma.user.count({ where: { role: "FACULTY" } }),
    prisma.route.count(),
    prisma.vehicle.groupBy({
      by: ["status"],
      where: { isActive: true },
      _count: { status: true },
    }),
  ])

  const statusMap: Record<string, number> = {}
  vehiclesByStatus.forEach((v: { status: string; _count: { status: number } }) => {
    statusMap[v.status] = v._count.status
  })

  return NextResponse.json({
    totalVehicles,
    activeVehicles,
    pendingBookings,
    approvedBookings,
    totalUsers,
    totalRoutes,
    available: statusMap.AVAILABLE ?? 0,
    pending: statusMap.PENDING ?? 0,
    reserved: statusMap.RESERVED ?? 0,
  })
}
