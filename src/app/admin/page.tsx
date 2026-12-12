import { prisma } from "@/lib/db"
import {
  Bus, Users, CalendarCheck, CheckCircle, Clock3, Route, TrendingUp,
} from "lucide-react"

export const dynamic = "force-dynamic"

export default async function AdminDashboard() {
  const [
    totalVehicles,
    pendingBookings,
    approvedBookings,
    totalUsers,
    totalRoutes,
    vehiclesByStatus,
    recentBookings,
  ] = await Promise.all([
    prisma.vehicle.count({ where: { isActive: true } }),
    prisma.booking.count({ where: { status: "PENDING" } }),
    prisma.booking.count({ where: { status: "APPROVED" } }),
    prisma.user.count({ where: { role: "FACULTY" } }),
    prisma.route.count(),
    prisma.vehicle.groupBy({ by: ["status"], where: { isActive: true }, _count: { status: true } }),
    prisma.booking.findMany({
      take: 5,
      orderBy: { requestedAt: "desc" },
      include: { vehicle: { include: { vehicleType: true } }, user: { select: { name: true } } },
    }),
  ])

  const statusMap = Object.fromEntries(
    vehiclesByStatus.map((v: { status: string; _count: { status: number } }) => [v.status, v._count.status])
  )

  const stats = [
    { label: "Total Vehicles", value: totalVehicles, icon: Bus, color: "text-green-600", bg: "bg-green-100" },
    { label: "Pending Requests", value: pendingBookings, icon: Clock3, color: "text-amber-600", bg: "bg-amber-100" },
    { label: "Approved Bookings", value: approvedBookings, icon: CheckCircle, color: "text-cyan-600", bg: "bg-cyan-100" },
    { label: "Faculty Users", value: totalUsers, icon: Users, color: "text-purple-600", bg: "bg-purple-100" },
    { label: "Routes", value: totalRoutes, icon: Route, color: "text-blue-600", bg: "bg-blue-100" },
    { label: "Available", value: statusMap["AVAILABLE"] ?? 0, icon: TrendingUp, color: "text-green-600", bg: "bg-green-100" },
  ]

  const STATUS_LABELS: Record<string, string> = {
    PENDING: "Pending",
    APPROVED: "Approved",
    REJECTED: "Rejected",
    CANCELLED: "Cancelled",
  }
  const STATUS_COLORS: Record<string, string> = {
    PENDING: "bg-amber-100 text-amber-700",
    APPROVED: "bg-green-100 text-green-700",
    REJECTED: "bg-red-100 text-red-700",
    CANCELLED: "bg-gray-100 text-gray-500",
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-green-900">Admin Dashboard</h1>
        <p className="text-green-600 mt-1">Overview of the transport management system</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mb-10">
        {stats.map((stat, i) => {
          const Icon = stat.icon
          return (
            <div key={i} className="bg-white rounded-2xl border border-green-100 shadow-sm p-5 flex flex-col gap-3">
              <div className={`w-10 h-10 rounded-xl ${stat.bg} flex items-center justify-center`}>
                <Icon className={`w-5 h-5 ${stat.color}`} />
              </div>
              <div>
                <p className="text-2xl font-bold text-green-900">{stat.value}</p>
                <p className="text-xs text-green-500 mt-0.5">{stat.label}</p>
              </div>
            </div>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-green-100 shadow-sm p-6">
          <h2 className="text-lg font-bold text-green-900 mb-4 flex items-center gap-2">
            <CalendarCheck className="w-5 h-5 text-green-600" />
            Recent Booking Requests
          </h2>
          {recentBookings.length === 0 ? (
            <p className="text-green-400 text-sm text-center py-8">No bookings yet</p>
          ) : (
            <div className="space-y-3">
              {recentBookings.map((b: typeof recentBookings[0]) => (
                <div key={b.id} className="flex items-center justify-between py-3 border-b border-green-50 last:border-0">
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-green-900 text-sm">{b.user.name}</p>
                    <p className="text-xs text-green-500">
                      {b.vehicle.vehicleId} · {b.vehicle.vehicleType.name}
                    </p>
                    <p className="text-xs text-green-400 mt-0.5">
                      {new Date(b.requestedAt).toLocaleString()}
                    </p>
                  </div>
                  <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${STATUS_COLORS[b.status] ?? "bg-gray-100"}`}>
                    {STATUS_LABELS[b.status] ?? b.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-green-100 shadow-sm p-6">
          <h2 className="text-lg font-bold text-green-900 mb-4 flex items-center gap-2">
            <Bus className="w-5 h-5 text-green-600" />
            Fleet Status
          </h2>
          <div className="space-y-4">
            {[
              { label: "Available", count: statusMap["AVAILABLE"] ?? 0, color: "bg-green-500", pct: totalVehicles },
              { label: "Pending", count: statusMap["PENDING"] ?? 0, color: "bg-amber-400", pct: totalVehicles },
              { label: "Reserved", count: statusMap["RESERVED"] ?? 0, color: "bg-red-400", pct: totalVehicles },
            ].map((item) => (
              <div key={item.label}>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="text-green-700 font-medium">{item.label}</span>
                  <span className="text-green-900 font-bold">{item.count}</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    style={{ width: item.pct > 0 ? `${(item.count / item.pct) * 100}%` : "0%", transition: "width 0.8s ease-out 0.2s" }}
                    className={`h-full rounded-full ${item.color}`}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
