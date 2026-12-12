import { auth } from "@/auth"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/db"
import AdminNav from "@/components/admin-nav"

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth()
  if (!session) redirect("/login")
  if (session.user.role !== "ADMIN") redirect("/dashboard")

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { name: true, image: true },
  })

  const pendingCount = await prisma.booking.count({ where: { status: "PENDING" } })

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <AdminNav userName={user?.name} userImage={user?.image} pendingCount={pendingCount} />
      <main className="flex-1">{children}</main>
    </div>
  )
}
