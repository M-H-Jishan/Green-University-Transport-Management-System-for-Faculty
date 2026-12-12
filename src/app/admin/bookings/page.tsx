import { prisma } from "@/lib/db"
import AdminBookingsClient from "@/components/admin/admin-bookings-client"

export const dynamic = "force-dynamic"

export default async function AdminBookingsPage() {
  const bookings = await prisma.booking.findMany({
    include: {
      vehicle: { include: { vehicleType: true } },
      user: { select: { id: true, name: true, email: true } },
      route: true,
      approvedBy: { select: { name: true } },
    },
    orderBy: { requestedAt: "desc" },
  })

  return <AdminBookingsClient bookings={bookings} />
}
