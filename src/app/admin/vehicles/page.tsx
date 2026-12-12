import { prisma } from "@/lib/db"
import AdminVehiclesClient from "@/components/admin/admin-vehicles-client"

export const dynamic = "force-dynamic"

export default async function AdminVehiclesPage() {
  const vehicles = await prisma.vehicle.findMany({
    include: { vehicleType: true },
    orderBy: [{ isActive: "desc" }, { vehicleId: "asc" }],
  })
  const vehicleTypes = await prisma.vehicleType.findMany({ orderBy: { name: "asc" } })

  return <AdminVehiclesClient vehicles={vehicles} vehicleTypes={vehicleTypes} />
}
