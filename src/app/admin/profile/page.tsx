import { auth } from "@/auth"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/db"
import ProfileClient from "@/components/profile/profile-client"

export const dynamic = "force-dynamic"

export default async function AdminProfilePage() {
  const session = await auth()
  if (!session) redirect("/login")
  if (session.user.role !== "ADMIN") redirect("/dashboard")

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { name: true, email: true, image: true, designation: true, department: true },
  })

  if (!user) redirect("/login")

  return (
    <ProfileClient
      userId={session.user.id}
      initialName={user.name}
      initialEmail={user.email}
      initialImage={user.image}
      initialDesignation={user.designation}
      initialDepartment={user.department}
      role="ADMIN"
    />
  )
}
