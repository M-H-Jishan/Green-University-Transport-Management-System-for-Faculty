"use client"

import { useState, useMemo } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Car, Bus, Truck, Search, X, ChevronRight,
  Calendar, Clock, MapPin, User,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import Link from "next/link"

type VehicleStatus = "AVAILABLE" | "PENDING" | "RESERVED"

interface VehicleTypeWithVehicles {
  id: string
  name: string
  slug: string
  totalSeats: number
  description?: string | null
  icon?: string | null
  vehicles: { status: VehicleStatus }[]
}

interface Booking {
  id: string
  status: string
  bookingDate: string | Date
  startTime: string
  endTime: string
  seatsRequested: number
  routeText?: string | null
  notes?: string | null
  requestedAt: string | Date
  user: { name: string; email: string }
  route: { name: string } | null
}

interface VehicleWithDetails {
  id: string
  vehicleId: string
  status: VehicleStatus
  vehicleType: {
    id: string
    name: string
    slug: string
    totalSeats: number
    icon: string | null
  }
  bookings: Booking[]
}

interface Props {
  vehicleTypes: VehicleTypeWithVehicles[]
  allVehicles: VehicleWithDetails[]
  userName: string
}

const ICONS: Record<string, React.ElementType> = {
  "private-car": Car,
  "hiace": Truck,
  "coaster-bus": Bus,
  "regular-bus": Bus,
  "business-bus": Bus,
  "premium-ac-bus": Bus,
}

const STATUS_COLORS: Record<VehicleStatus, string> = {
  AVAILABLE: "bg-green-100 text-green-700 border-green-200",
  PENDING: "bg-amber-100 text-amber-700 border-amber-200",
  RESERVED: "bg-cyan-100 text-cyan-700 border-cyan-200",
}

const STATUS_DOT: Record<VehicleStatus, string> = {
  AVAILABLE: "bg-green-500",
  PENDING: "bg-amber-500",
  RESERVED: "bg-cyan-500",
}

const CARD_GRADIENTS = [
  "from-green-500 to-emerald-600",
  "from-cyan-500 to-teal-600",
  "from-green-600 to-cyan-600",
  "from-teal-500 to-green-600",
  "from-emerald-500 to-cyan-600",
  "from-green-700 to-teal-600",
]

type StatusFilter = "all" | "available" | "pending" | "reserved"
type SeatFilter = "any" | "small" | "medium" | "large"

const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "available", label: "Available" },
  { value: "pending", label: "Pending" },
  { value: "reserved", label: "Reserved" },
]

const SEAT_OPTIONS: { value: SeatFilter; label: string }[] = [
  { value: "any", label: "Any" },
  { value: "small", label: "≤ 7 seats" },
  { value: "medium", label: "8–25 seats" },
  { value: "large", label: "25+ seats" },
]

export default function DashboardClient({ vehicleTypes, allVehicles, userName }: Props) {
  const [search, setSearch] = useState("")
  const [filterStatus, setFilterStatus] = useState<StatusFilter>("all")
  const [filterSeats, setFilterSeats] = useState<SeatFilter>("any")

  const isFiltering = filterStatus !== "all" || filterSeats !== "any" || search !== ""

  // Flat vehicle list when filtering
  const filteredVehicles = useMemo(() => {
    if (!isFiltering) return []
    return allVehicles.filter((v) => {
      const matchesSearch =
        v.vehicleId.toLowerCase().includes(search.toLowerCase()) ||
        v.vehicleType.name.toLowerCase().includes(search.toLowerCase())
      const matchesStatus =
        filterStatus === "all" ||
        (filterStatus === "available" && v.status === "AVAILABLE") ||
        (filterStatus === "pending" && v.status === "PENDING") ||
        (filterStatus === "reserved" && v.status === "RESERVED")
      const seats = v.vehicleType.totalSeats
      const matchesSeats =
        filterSeats === "any" ||
        (filterSeats === "small" && seats <= 7) ||
        (filterSeats === "medium" && seats > 7 && seats <= 25) ||
        (filterSeats === "large" && seats > 25)
      return matchesSearch && matchesStatus && matchesSeats
    })
  }, [allVehicles, search, filterStatus, filterSeats, isFiltering])

  // Category cards when not filtering
  const filteredTypes = useMemo(() => {
    return vehicleTypes.filter((vt) =>
      vt.name.toLowerCase().includes(search.toLowerCase())
    )
  }, [vehicleTypes, search])

  const hour = new Date().getHours()
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening"

  const activeFilterCount =
    (filterStatus !== "all" ? 1 : 0) + (filterSeats !== "any" ? 1 : 0)

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="text-3xl font-bold text-green-900">
          {greeting}, {userName?.split(" ")[0]} 👋
        </h1>
        <p className="text-green-600 mt-1">Book your transport for today&apos;s journey</p>
      </motion.div>

      {/* Search bar */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="mb-4"
      >
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-green-500" />
          <Input
            placeholder="Search vehicles or types…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 pr-4 py-3 rounded-xl border-green-200 focus:border-green-500 focus:ring-green-500/20 bg-white shadow-sm"
          />
          {search && (
            <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </motion.div>

      {/* Clickable filter chips */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="flex flex-col gap-3 mb-6"
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-medium text-green-700 mr-1">Status:</span>
          {STATUS_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setFilterStatus(opt.value)}
              className={cn(
                "px-3.5 py-1.5 rounded-full text-sm font-medium border transition-all",
                filterStatus === opt.value
                  ? "bg-green-600 text-white border-green-600 shadow-sm"
                  : "bg-white text-green-700 border-green-200 hover:bg-green-50"
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-medium text-green-700 mr-1">Seats:</span>
          {SEAT_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setFilterSeats(opt.value)}
              className={cn(
                "px-3.5 py-1.5 rounded-full text-sm font-medium border transition-all",
                filterSeats === opt.value
                  ? "bg-green-600 text-white border-green-600 shadow-sm"
                  : "bg-white text-green-700 border-green-200 hover:bg-green-50"
              )}
            >
              {opt.label}
            </button>
          ))}
          {activeFilterCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => { setFilterStatus("all"); setFilterSeats("any") }}
              className="text-red-500 hover:bg-red-50 ml-2"
            >
              <X className="w-3.5 h-3.5 mr-1" />
              Clear
            </Button>
          )}
        </div>
      </motion.div>

      {/* Results */}
      {isFiltering ? (
        /* Flat vehicle list */
        filteredVehicles.length === 0 ? (
          <div className="text-center py-20">
            <Bus className="w-12 h-12 text-green-300 mx-auto mb-4" />
            <p className="text-green-600 font-medium">No vehicles match your filters</p>
            <p className="text-green-400 text-sm mt-1">Try adjusting your selection</p>
          </div>
        ) : (
          <>
            <p className="text-sm text-green-600 mb-4">
              {filteredVehicles.length} vehicle{filteredVehicles.length !== 1 ? "s" : ""} found
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredVehicles.map((v, i) => {
                const Icon = ICONS[v.vehicleType.slug] ?? Bus
                const meta = STATUS_COLORS[v.status]
                const dot = STATUS_DOT[v.status]
                return (
                  <motion.div
                    key={v.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                    className="bg-white rounded-2xl border border-green-100 shadow-sm overflow-hidden hover:shadow-md transition-shadow"
                  >
                    <div className="p-5">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center">
                            <Icon className="w-5 h-5 text-green-600" />
                          </div>
                          <div>
                            <h3 className="font-bold text-green-900">{v.vehicleId}</h3>
                            <p className="text-xs text-green-500">{v.vehicleType.name} · {v.vehicleType.totalSeats} seats</p>
                          </div>
                        </div>
                        <Badge variant="outline" className={meta}>
                          <span className={cn("w-1.5 h-1.5 rounded-full mr-1.5", dot)} />
                          {v.status === "AVAILABLE" ? "Available" : v.status === "PENDING" ? "Pending" : "Reserved"}
                        </Badge>
                      </div>

                      {v.status !== "AVAILABLE" && v.bookings.length > 0 && (
                        <div className="bg-gray-50 rounded-xl p-3 mb-3 text-xs text-gray-600 space-y-2">
                          {v.bookings.map((b) => (
                            <div key={b.id} className="space-y-1 pb-2 border-b border-gray-200 last:border-0 last:pb-0">
                              <div className="flex items-center gap-1.5 font-medium text-gray-700">
                                <User className="w-3 h-3" />
                                {b.user.name}
                                <span className={cn(
                                  "ml-1 px-1.5 py-0.5 rounded text-[10px] font-semibold",
                                  b.status === "APPROVED"
                                    ? "bg-cyan-100 text-cyan-700"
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
                                <p className="text-gray-400 italic">&quot;{b.notes}&quot;</p>
                              )}
                            </div>
                          ))}
                        </div>
                      )}

                      <Link href={`/vehicles/${v.vehicleType.slug}`}>
                        <Button
                          className={cn(
                            "w-full rounded-xl text-sm font-medium",
                            v.status === "AVAILABLE"
                              ? "gradient-brand text-white hover:opacity-90"
                              : v.status === "PENDING"
                              ? "bg-amber-100 text-amber-700 hover:bg-amber-200 border border-amber-200"
                              : "bg-gray-100 text-gray-400 cursor-not-allowed"
                          )}
                        >
                          {v.status === "AVAILABLE" ? "Book Now" : v.status === "PENDING" ? "Pending…" : "Reserved"}
                        </Button>
                      </Link>
                    </div>
                  </motion.div>
                )
              })}
            </div>
          </>
        )
      ) : (
        /* Category cards (default view) */
        filteredTypes.length === 0 ? (
          <div className="text-center py-20">
            <Bus className="w-12 h-12 text-green-300 mx-auto mb-4" />
            <p className="text-green-600 font-medium">No vehicle types match your search</p>
            <p className="text-green-400 text-sm mt-1">Try adjusting your search</p>
          </div>
        ) : (
          <motion.div
            layout
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {filteredTypes.map((vt, i) => {
              const Icon = ICONS[vt.slug] ?? Bus
              const available = vt.vehicles.filter((v) => v.status === "AVAILABLE").length
              const pending = vt.vehicles.filter((v) => v.status === "PENDING").length
              const reserved = vt.vehicles.filter((v) => v.status === "RESERVED").length
              const total = vt.vehicles.length
              const gradient = CARD_GRADIENTS[i % CARD_GRADIENTS.length]

              return (
                <motion.div
                  key={vt.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06 }}
                  whileHover={{ y: -4, boxShadow: "0 20px 40px rgba(21,128,61,0.15)" }}
                  className="rounded-2xl bg-white border border-green-100 shadow-sm overflow-hidden group cursor-pointer"
                >
                  <Link href={`/vehicles/${vt.slug}`} className="block">
                    <div className={`bg-gradient-to-br ${gradient} p-6 relative overflow-hidden`}>
                      <div className="absolute -top-6 -right-6 w-24 h-24 rounded-full bg-white/10" />
                      <div className="absolute -bottom-4 -left-4 w-16 h-16 rounded-full bg-white/5" />
                      <Icon className="w-10 h-10 text-white relative z-10 drop-shadow" />
                      <div className="mt-4 relative z-10">
                        <h3 className="text-xl font-bold text-white">{vt.name}</h3>
                        <p className="text-white/80 text-sm mt-0.5">{vt.totalSeats} passenger seats</p>
                      </div>
                    </div>

                    <div className="p-5">
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-sm text-gray-500">{total} vehicle{total !== 1 ? "s" : ""} total</span>
                        <ChevronRight className="w-4 h-4 text-green-400 group-hover:text-green-600 group-hover:translate-x-1 transition-all" />
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {available > 0 && (
                          <Badge variant="outline" className={STATUS_COLORS.AVAILABLE}>
                            {available} Available
                          </Badge>
                        )}
                        {pending > 0 && (
                          <Badge variant="outline" className={cn(STATUS_COLORS.PENDING, "animate-pulse")}>
                            {pending} Pending
                          </Badge>
                        )}
                        {reserved > 0 && (
                          <Badge variant="outline" className={STATUS_COLORS.RESERVED}>
                            {reserved} Reserved
                          </Badge>
                        )}
                        {total === 0 && (
                          <Badge variant="outline" className="text-gray-500 border-gray-200">
                            No vehicles
                          </Badge>
                        )}
                      </div>
                    </div>
                  </Link>
                </motion.div>
              )
            })}
          </motion.div>
        )
      )}
    </div>
  )
}
