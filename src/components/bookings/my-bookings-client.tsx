"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { Calendar, Clock, MapPin, CheckCircle, XCircle, Clock3, Ban, ChevronDown, ChevronUp } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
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
  seatsBooked: unknown
  routeText?: string | null
  notes?: string | null
  requestedAt: string | Date
  approvedAt?: string | Date | null
  vehicle: { vehicleId: string; vehicleType: { name: string } }
  route?: { name: string } | null
  approvedBy?: { name: string } | null
}

interface Props {
  bookings: Booking[]
}

const STATUS_META: Record<BookingStatus, { label: string; badge: string; icon: React.ElementType }> = {
  PENDING: { label: "Pending", badge: "bg-amber-100 text-amber-700 border-amber-200", icon: Clock3 },
  APPROVED: { label: "Approved", badge: "bg-green-100 text-green-700 border-green-200", icon: CheckCircle },
  REJECTED: { label: "Rejected", badge: "bg-red-100 text-red-700 border-red-200", icon: XCircle },
  CANCELLED: { label: "Cancelled", badge: "bg-gray-100 text-gray-500 border-gray-200", icon: Ban },
}

export default function MyBookingsClient({ bookings }: Props) {
  const router = useRouter()
  const [expanded, setExpanded] = useState<string | null>(null)
  const [cancelling, setCancelling] = useState<string | null>(null)

  const handleCancel = async (id: string) => {
    if (!confirm("Cancel this booking?")) return
    setCancelling(id)
    try {
      const res = await fetch(`/api/bookings/${id}`, { method: "DELETE" })
      if (res.ok) {
        toast.success("Booking cancelled")
        router.refresh()
      } else {
        toast.error("Failed to cancel")
      }
    } finally {
      setCancelling(null)
    }
  }

  if (bookings.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16 text-center">
        <Calendar className="w-12 h-12 text-green-300 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-green-800 mb-2">No Bookings Yet</h2>
        <p className="text-green-500">Visit the dashboard to book a vehicle for your journey.</p>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-green-900">My Bookings</h1>
        <p className="text-green-600 text-sm mt-1">{bookings.length} booking{bookings.length !== 1 ? "s" : ""} total</p>
      </div>

      <div className="space-y-4">
        {bookings.map((b, i) => {
          const meta = STATUS_META[b.status]
          const Icon = meta.icon
          const isExpanded = expanded === b.id
          const seatsList = Array.isArray(b.seatsBooked) ? b.seatsBooked as string[] : []

          return (
            <motion.div
              key={b.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="bg-white rounded-2xl border border-green-100 shadow-sm overflow-hidden"
            >
              <div
                className="flex items-center justify-between p-5 cursor-pointer hover:bg-green-50/50"
                onClick={() => setExpanded(isExpanded ? null : b.id)}
              >
                <div className="flex items-center gap-4 flex-1 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center shrink-0">
                    <Icon className={cn("w-5 h-5", meta.badge.split(" ")[1])} />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-green-900 truncate">{b.vehicle.vehicleId}</span>
                      <span className="text-sm text-green-500 truncate">{b.vehicle.vehicleType.name}</span>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-green-600 mt-0.5 flex-wrap">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(b.bookingDate).toLocaleDateString()}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {b.startTime} – {b.endTime}
                      </span>
                      {(b.route || b.routeText) && (
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {b.route?.name ?? b.routeText}
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        Requested {new Date(b.requestedAt).toLocaleDateString()} {new Date(b.requestedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 ml-3">
                  <Badge variant="outline" className={meta.badge}>{meta.label}</Badge>
                  {isExpanded ? <ChevronUp className="w-4 h-4 text-green-500" /> : <ChevronDown className="w-4 h-4 text-green-500" />}
                </div>
              </div>

              {isExpanded && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="border-t border-green-100 px-5 py-4 space-y-3"
                >
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
                    <div>
                      <p className="text-xs text-green-500 mb-0.5">Seats Requested</p>
                      <p className="font-semibold text-green-900">{b.seatsRequested}</p>
                    </div>
                    {seatsList.length > 0 && (
                      <div className="col-span-2 sm:col-span-1">
                        <p className="text-xs text-green-500 mb-0.5">Selected Seats</p>
                        <div className="flex flex-wrap gap-1">
                          {seatsList.map((s) => (
                            <span key={s} className="bg-cyan-100 text-cyan-700 text-xs px-2 py-0.5 rounded-lg font-medium">{s}</span>
                          ))}
                        </div>
                      </div>
                    )}
                    {b.approvedBy && (
                      <div>
                        <p className="text-xs text-green-500 mb-0.5">Processed By</p>
                        <p className="font-semibold text-green-900">{b.approvedBy.name}</p>
                      </div>
                    )}
                    {b.notes && (
                      <div className="col-span-2 sm:col-span-3">
                        <p className="text-xs text-green-500 mb-0.5">Notes</p>
                        <p className="text-green-700">{b.notes}</p>
                      </div>
                    )}
                    <div>
                      <p className="text-xs text-green-500 mb-0.5">Requested At</p>
                      <p className="font-medium text-green-800 text-xs">{new Date(b.requestedAt).toLocaleString()}</p>
                    </div>
                  </div>

                  {b.status === "PENDING" && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleCancel(b.id)}
                      disabled={cancelling === b.id}
                      className="text-red-600 border-red-200 hover:bg-red-50 rounded-xl"
                    >
                      {cancelling === b.id ? "Cancelling…" : "Cancel Booking"}
                    </Button>
                  )}
                </motion.div>
              )}
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
