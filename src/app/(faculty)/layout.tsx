import { auth } from "@/auth"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/db"
import FacultyNav from "@/components/faculty-nav"

export default async function FacultyLayout({ children }: { children: React.ReactNode }) {
  const session = await auth()
  if (!session) redirect("/login")
  if (session.user.role === "ADMIN") redirect("/admin")

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { name: true, email: true, image: true },
  })

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <FacultyNav userName={user?.name} userEmail={user?.email} userImage={user?.image} />
      <main className="flex-1">{children}</main>
    </div>
  )
}
