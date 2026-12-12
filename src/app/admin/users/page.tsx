import { prisma } from "@/lib/db"

export const dynamic = "force-dynamic"

export default async function AdminUsersPage() {
  const users = await prisma.user.findMany({
    select: {
      id: true, name: true, email: true, role: true, createdAt: true,
      _count: { select: { bookings: true } },
    },
    orderBy: { createdAt: "desc" },
  })

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-green-900">User Management</h1>
        <p className="text-green-600 text-sm mt-1">{users.filter((u: typeof users[0]) => u.role === "FACULTY").length} faculty · {users.filter((u: typeof users[0]) => u.role === "ADMIN").length} admin</p>
      </div>

      <div className="bg-white rounded-2xl border border-green-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-green-100 bg-green-50/50">
                <th className="text-left px-5 py-3 text-xs font-semibold text-green-600 uppercase tracking-wide">Name</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-green-600 uppercase tracking-wide">Email</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-green-600 uppercase tracking-wide">Role</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-green-600 uppercase tracking-wide">Bookings</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-green-600 uppercase tracking-wide">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-green-50">
              {users.map((u: typeof users[0]) => (
                <tr key={u.id} className="hover:bg-green-50/50">
                  <td className="px-5 py-4 font-semibold text-green-900">{u.name}</td>
                  <td className="px-5 py-4 text-green-600">{u.email}</td>
                  <td className="px-5 py-4">
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${u.role === "ADMIN" ? "bg-purple-100 text-purple-700" : "bg-green-100 text-green-700"}`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-green-700">{u._count.bookings}</td>
                  <td className="px-5 py-4 text-green-500 text-xs">{new Date(u.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
