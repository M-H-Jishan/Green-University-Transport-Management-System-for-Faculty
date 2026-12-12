"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { ArrowLeft, Car, Bus, Info, X, Calendar, Clock, MapPin, User } from "lucide-react"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import BookingModal from "@/components/booking/booking-modal"
import { toast } from "sonner"
import { useRouter } from "next/navigation"

type VehicleStatus = "AVAILABLE" | "PENDING" | "RESERVED"

interface Booking {
  id: string
  status: string
  bookingDate: string | Date
  startTime: string
  endTime: string
  seatsRequested: number
  seatsBooked: unknown
  routeText?: string | null
  notes?: string | null
  requestedAt: string | Date
  user: { name: string; email: string }
  route: { name: string } | null
}

interface Vehicle {
  id: string
  vehicleId: string
  status: VehicleStatus
  bookings: Booking[]
}

interface VehicleType {
  id: string
  name: string
  slug: string
  totalSeats: number
  layoutConfig: unknown
  description?: string | null
}

interface Props {
  vehicleType: VehicleType
  vehicles: Vehicle[]
  userId: string
}

const STATUS_META: Record<VehicleStatus, { label: string; badge: string; dot: string }> = {
  AVAILABLE: { label: "Available", badge: "bg-green-100 text-green-700 border-green-200", dot: "bg-green-500" },
  PENDING: { label: "Pending", badge: "bg-amber-100 text-amber-700 border-amber-200", dot: "bg-amber-500" },
  RESERVED: { label: "Reserved", badge: "bg-red-100 text-red-700 border-red-200", dot: "bg-red-500" },
}

export default function VehicleListClient({ vehicleType, vehicles, userId }: Props) {
  const router = useRouter()
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null)
  const [infoVehicle, setInfoVehicle] = useState<Vehicle | null>(null)
  const [bookingOpen, setBookingOpen] = useState(false)

  const getTakenSeats = (v: Vehicle): string[] => {
    return v.bookings.flatMap((b) => b.seatsBooked as string[])
  }

  const getAvailableCount = (v: Vehicle): number => {
    const taken = getTakenSeats(v).length
    return Math.max(0, vehicleType.totalSeats - taken)
  }

  const handleBook = (v: Vehicle) => {
    if (getAvailableCount(v) === 0) {
      toast.error("No available seats left on this vehicle")
      return
    }
    setSelectedVehicle(v)
    setBookingOpen(true)
  }

  const handleBookingSuccess = () => {
    toast.success("Booking request submitted!")
    setBookingOpen(false)
    setSelectedVehicle(null)
    router.refresh()
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center gap-4 mb-8">
        <Link href="/dashboard">
          <Button variant="ghost" size="sm" className="gap-2 text-green-700 hover:bg-green-50">
            <ArrowLeft className="w-4 h-4" />
            Back
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-green-900">{vehicleType.name}</h1>
          <p className="text-green-600 text-sm">{vehicleType.totalSeats} seats · {vehicles.length} vehicle{vehicles.length !== 1 ? "s" : ""}</p>
        </div>
      </div>

      {vehicles.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-green-100 shadow-sm">
          <Bus className="w-12 h-12 text-green-300 mx-auto mb-4" />
          <p className="text-green-700 font-medium">No vehicles of this type available</p>
          <p className="text-green-400 text-sm mt-1">Check back later or contact admin</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {vehicles.map((v, i) => {
            const meta = STATUS_META[v.status]
            return (
              <motion.div
                key={v.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="bg-white rounded-2xl border border-green-100 shadow-sm overflow-hidden hover:shadow-md transition-shadow"
              >
                <div className="p-5">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center">
                        <Car className="w-5 h-5 text-green-600" />
                      </div>
                      <div>
                        <h3 className="font-bold text-green-900">{v.vehicleId}</h3>
                        <p className="text-xs text-green-500">{vehicleType.totalSeats} seats</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className={meta.badge}>
                        <span className={cn("w-1.5 h-1.5 rounded-full mr-1.5", meta.dot)} />
                        {meta.label}
                      </Badge>
                    </div>
                  </div>

                  {v.status !== "AVAILABLE" && v.bookings.length > 0 && (
                    <div className="bg-gray-50 rounded-xl p-3 mb-4 text-xs text-gray-600 space-y-2">
                      {v.bookings.map((b) => (
                        <div key={b.id} className="space-y-1 pb-2 border-b border-gray-200 last:border-0 last:pb-0">
                          <div className="flex items-center gap-1.5 font-medium text-gray-700">
                            <User className="w-3 h-3" />
                            {b.user.name}
                            <span className={cn(
                              "ml-1 px-1.5 py-0.5 rounded text-[10px] font-semibold",
                              b.status === "APPROVED"
                                ? "bg-red-100 text-red-700"
                                : "bg-amber-100 text-amber-700"
                            )}>
                              {b.status === "APPROVED" ? "RESERVED" : "PENDING"}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <MapPin className="w-3 h-3 text-gray-400" />
                            {b.route?.name ?? b.routeText ?? "—"}
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Calendar className="w-3 h-3 text-gray-400" />
                            {new Date(b.bookingDate).toLocaleDateString()}
                            <Clock className="w-3 h-3 text-gray-400 ml-1" />
                            {b.startTime} – {b.endTime}
                          </div>
                          <div className="flex items-center gap-1.5 text-gray-400">
                            <Clock className="w-3 h-3" />
                            Requested: {new Date(b.requestedAt).toLocaleDateString()} {new Date(b.requestedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                          </div>
                          {b.notes && (
                            <p className="text-gray-400 italic">"{b.notes}"</p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex gap-2">
                    <Button
                      onClick={() => handleBook(v)}
                      disabled={getAvailableCount(v) === 0}
                      className={cn(
                        "flex-1 rounded-xl text-sm font-medium",
                        getAvailableCount(v) === 0
                          ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                          : v.status === "AVAILABLE"
                          ? "gradient-brand text-white hover:opacity-90"
                          : "bg-amber-100 text-amber-700 hover:bg-amber-200 border border-amber-200"
                      )}
                    >
                      {getAvailableCount(v) === 0
                        ? "Fully Booked"
                        : v.status === "AVAILABLE"
                        ? "Book Now"
                        : `Book ${getAvailableCount(v)} seat${getAvailableCount(v) !== 1 ? "s" : ""}`}
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => setInfoVehicle(infoVehicle?.id === v.id ? null : v)}
                      className="rounded-xl border-green-200 text-green-600 hover:bg-green-50"
                    >
                      <Info className="w-4 h-4" />
                    </Button>
                  </div>

                  <AnimatePresence>
                    {infoVehicle?.id === v.id && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden mt-3"
                      >
                        <div className="bg-green-50 rounded-xl p-3 text-xs text-green-700">
                          <p><span className="font-semibold">Vehicle ID:</span> {v.vehicleId}</p>
                          <p><span className="font-semibold">Type:</span> {vehicleType.name}</p>
                          <p><span className="font-semibold">Capacity:</span> {vehicleType.totalSeats} passengers</p>
                          <p><span className="font-semibold">Status:</span> {meta.label}</p>
                          {vehicleType.description && <p className="mt-1">{vehicleType.description}</p>}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            )
          })}
        </div>
      )}

      {selectedVehicle && (
        <BookingModal
          open={bookingOpen}
          onClose={() => { setBookingOpen(false); setSelectedVehicle(null) }}
          vehicle={selectedVehicle}
          vehicleType={vehicleType}
          userId={userId}
          bookedSeats={getTakenSeats(selectedVehicle)}
          onSuccess={handleBookingSuccess}
        />
      )}
    </div>
  )
}
