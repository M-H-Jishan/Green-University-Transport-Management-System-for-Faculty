import { prisma } from "@/lib/db"
import AdminMapClient from "@/components/admin/admin-map-client"

export const dynamic = "force-dynamic"

export default async function AdminMapPage() {
  const vehicles = await prisma.vehicle.findMany({
    where: { isActive: true },
    include: { vehicleType: true },
  })

  const vehicleTypes = await prisma.vehicleType.findMany({
    select: { id: true, name: true, slug: true },
  })

  return <AdminMapClient vehicles={vehicles} vehicleTypes={vehicleTypes} />
}
