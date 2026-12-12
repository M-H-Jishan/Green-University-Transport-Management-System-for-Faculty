import { notFound } from "next/navigation"
import { prisma } from "@/lib/db"
import { auth } from "@/auth"
import VehicleListClient from "@/components/vehicles/vehicle-list-client"

export const dynamic = "force-dynamic"

interface Props {
  params: Promise<{ typeSlug: string }>
}

export default async function VehicleListPage({ params }: Props) {
  const { typeSlug } = await params
  const session = await auth()

  const vehicleType = await prisma.vehicleType.findUnique({
    where: { slug: typeSlug },
  })
  if (!vehicleType) notFound()

  const vehicles = await prisma.vehicle.findMany({
    where: { vehicleTypeId: vehicleType.id, isActive: true },
    include: {
      bookings: {
        where: { status: { in: ["PENDING", "APPROVED"] } },
        include: { user: { select: { name: true, email: true } }, route: true },
        orderBy: { requestedAt: "desc" },
      },
    },
    orderBy: { vehicleId: "asc" },
  })

  return (
    <VehicleListClient
      vehicleType={vehicleType}
      vehicles={vehicles}
      userId={session?.user.id ?? ""}
    />
  )
}
