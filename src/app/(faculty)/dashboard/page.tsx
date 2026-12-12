import { prisma } from "@/lib/db"
import DashboardClient from "@/components/dashboard/dashboard-client"
import { auth } from "@/auth"

export const dynamic = "force-dynamic"

export default async function DashboardPage() {
  const session = await auth()

  const vehicleTypes = await prisma.vehicleType.findMany({
    include: {
      vehicles: {
        where: { isActive: true },
        select: { status: true },
      },
    },
    orderBy: { name: "asc" },
  })

  const allVehicles = await prisma.vehicle.findMany({
    where: { isActive: true },
    include: {
      vehicleType: {
        select: { id: true, name: true, slug: true, totalSeats: true, icon: true },
      },
      bookings: {
        where: { status: { in: ["PENDING", "APPROVED"] } },
        include: { user: { select: { name: true, email: true } }, route: true },
        orderBy: { requestedAt: "desc" },
        take: 3,
      },
    },
    orderBy: { vehicleId: "asc" },
  })

  return (
    <DashboardClient
      vehicleTypes={vehicleTypes}
      allVehicles={allVehicles}
      userName={session?.user.name ?? ""}
    />
  )
}
