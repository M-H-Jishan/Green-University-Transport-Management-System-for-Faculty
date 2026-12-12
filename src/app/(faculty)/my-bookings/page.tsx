import { auth } from "@/auth"
import { prisma } from "@/lib/db"
import MyBookingsClient from "@/components/bookings/my-bookings-client"

export const dynamic = "force-dynamic"

export default async function MyBookingsPage() {
  const session = await auth()

  const bookings = await prisma.booking.findMany({
    where: { userId: session!.user.id },
    include: {
      vehicle: { include: { vehicleType: true } },
      route: true,
      approvedBy: { select: { name: true } },
    },
    orderBy: { requestedAt: "desc" },
  })

  return <MyBookingsClient bookings={bookings} />
}
