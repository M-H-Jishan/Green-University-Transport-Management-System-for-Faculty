"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { CheckCircle, XCircle, Clock3, Ban, Search, Filter } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { toast } from "sonner"
import { useRouter } from "next/navigation"
import { cn } from "@/lib/utils"

type BookingStatus = "PENDING" | "APPROVED" | "REJECTED" | "CANCELLED"

interface Booking {
  id: string
  status: BookingStatus
  bookingDate: string | Date
  startTime: string
  endTime: string
  seatsRequested: number
  requestedAt: string | Date
  routeText?: string | null
  notes?: string | null
  vehicle: { vehicleId: string; vehicleType: { name: string } }
  user: { id: string; name: string; email: string }
  route?: { name: string } | null
  approvedBy?: { name: string } | null
}

interface Props { bookings: Booking[] }

const STATUS_META: Record<BookingStatus, { label: string; badge: string }> = {
  PENDING: { label: "Pending", badge: "bg-amber-100 text-amber-700 border-amber-200" },
  APPROVED: { label: "Approved", badge: "bg-green-100 text-green-700 border-green-200" },
  REJECTED: { label: "Rejected", badge: "bg-red-100 text-red-700 border-red-200" },
  CANCELLED: { label: "Cancelled", badge: "bg-gray-100 text-gray-500 border-gray-200" },
}

const FILTER_OPTIONS: { value: string; label: string }[] = [
  { value: "all", label: "All" },
  { value: "PENDING", label: "Pending" },
  { value: "APPROVED", label: "Approved" },
  { value: "REJECTED", label: "Rejected" },
  { value: "CANCELLED", label: "Cancelled" },
]

export default function AdminBookingsClient({ bookings }: Props) {
  const router = useRouter()
  const [search, setSearch] = useState("")
  const [filter, setFilter] = useState("all")
  const [processing, setProcessing] = useState<string | null>(null)

  const filtered = bookings.filter((b) => {
    const matchesSearch =
      b.user.name.toLowerCase().includes(search.toLowerCase()) ||
      b.vehicle.vehicleId.toLowerCase().includes(search.toLowerCase()) ||
      b.user.email.toLowerCase().includes(search.toLowerCase())
    const matchesFilter = filter === "all" || b.status === filter
    return matchesSearch && matchesFilter
  })

  const updateStatus = async (id: string, status: BookingStatus) => {
    setProcessing(id + status)
    try {
      const res = await fetch(`/api/bookings/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      })
      if (res.ok) {
        toast.success(`Booking ${status.toLowerCase()}`)
        router.refresh()
      } else {
        toast.error("Action failed")
      }
    } finally {
      setProcessing(null)
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-green-900">Booking Management</h1>
        <p className="text-green-600 text-sm mt-1">{bookings.length} total · {bookings.filter(b => b.status === "PENDING").length} pending</p>
      </div>

      <div className="bg-white rounded-2xl border border-green-100 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-green-100 flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by user or vehicle…"
              className="pl-9 rounded-xl border-green-200"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-green-500" />
            <div className="flex gap-1 flex-wrap">
              {FILTER_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setFilter(opt.value)}
                  className={cn(
                    "px-3 py-1.5 rounded-lg text-xs font-medium transition-colors",
                    filter === opt.value
                      ? "bg-green-600 text-white"
                      : "bg-green-50 text-green-700 hover:bg-green-100"
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-green-100 bg-green-50/50">
                <th className="text-left px-5 py-3 text-xs font-semibold text-green-600 uppercase tracking-wide">Requester</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-green-600 uppercase tracking-wide">Vehicle</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-green-600 uppercase tracking-wide">Date & Time</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-green-600 uppercase tracking-wide">Route</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-green-600 uppercase tracking-wide">Requested</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-green-600 uppercase tracking-wide">Status</th>
                <th className="text-right px-5 py-3 text-xs font-semibold text-green-600 uppercase tracking-wide">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-green-50">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-green-400">No bookings found</td>
                </tr>
              ) : (
                filtered.map((b, i) => {
                  const meta = STATUS_META[b.status]
                  return (
                    <motion.tr
                      key={b.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.02 }}
                      className="hover:bg-green-50/50"
                    >
                      <td className="px-5 py-4">
                        <p className="font-semibold text-green-900">{b.user.name}</p>
                        <p className="text-xs text-green-500">{b.user.email}</p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-medium text-green-900">{b.vehicle.vehicleId}</p>
                        <p className="text-xs text-green-500">{b.vehicle.vehicleType.name}</p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="text-green-800">{new Date(b.bookingDate).toLocaleDateString()}</p>
                        <p className="text-xs text-green-500">{b.startTime} – {b.endTime}</p>
                      </td>
                      <td className="px-5 py-4 text-green-700 max-w-32 truncate">
                        {b.route?.name ?? b.routeText ?? "—"}
                      </td>
                      <td className="px-5 py-4">
                        <p className="text-green-800 text-xs">{new Date(b.requestedAt).toLocaleDateString()}</p>
                        <p className="text-xs text-green-500">{new Date(b.requestedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</p>
                      </td>
                      <td className="px-5 py-4">
                        <Badge variant="outline" className={meta.badge}>{meta.label}</Badge>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-2">
                          {b.status === "PENDING" && (
                            <>
                              <Button
                                size="sm"
                                onClick={() => updateStatus(b.id, "APPROVED")}
                                disabled={!!processing}
                                className="bg-green-600 hover:bg-green-700 text-white rounded-lg h-8 px-3 gap-1 text-xs"
                              >
                                <CheckCircle className="w-3.5 h-3.5" />
                                Approve
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => updateStatus(b.id, "REJECTED")}
                                disabled={!!processing}
                                className="border-red-200 text-red-600 hover:bg-red-50 rounded-lg h-8 px-3 gap-1 text-xs"
                              >
                                <XCircle className="w-3.5 h-3.5" />
                                Reject
                              </Button>
                            </>
                          )}
                          {b.status === "APPROVED" && (
                            <span className="text-xs text-green-500 flex items-center gap-1">
                              <CheckCircle className="w-3.5 h-3.5" /> Done
                            </span>
                          )}
                          {b.status === "REJECTED" && (
                            <span className="text-xs text-red-400 flex items-center gap-1">
                              <XCircle className="w-3.5 h-3.5" /> Rejected
                            </span>
                          )}
                          {b.status === "CANCELLED" && (
                            <span className="text-xs text-gray-400 flex items-center gap-1">
                              <Ban className="w-3.5 h-3.5" /> Cancelled
                            </span>
                          )}
                        </div>
                      </td>
                    </motion.tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
