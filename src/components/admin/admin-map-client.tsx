"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { motion } from "framer-motion"
import { RefreshCw, Navigation } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"
import dynamic from "next/dynamic"
import "leaflet/dist/leaflet.css"

type VehicleStatus = "AVAILABLE" | "PENDING" | "RESERVED"

interface VehicleWithType {
  id: string
  vehicleId: string
  status: VehicleStatus
  currentLat?: number | null
  currentLng?: number | null
  vehicleType: { id: string; name: string; slug: string }
}

interface VehicleType {
  id: string
  name: string
  slug: string
}

interface Props {
  vehicles: VehicleWithType[]
  vehicleTypes: VehicleType[]
}

const GREEN_UNIVERSITY_CENTER: [number, number] = [23.7861, 90.4015]

const STATUS_COLORS: Record<VehicleStatus, string> = {
  AVAILABLE: "#16a34a",
  PENDING: "#d97706",
  RESERVED: "#dc2626",
}

const STATUS_BADGE: Record<VehicleStatus, string> = {
  AVAILABLE: "bg-green-100 text-green-700 border-green-200",
  PENDING: "bg-amber-100 text-amber-700 border-amber-200",
  RESERVED: "bg-red-100 text-red-700 border-red-200",
}

function addMockGps(vehicles: VehicleWithType[]) {
  return vehicles.map((v, i) => ({
    ...v,
    currentLat: v.currentLat ?? GREEN_UNIVERSITY_CENTER[0] + (Math.sin(i * 1.3) * 0.03),
    currentLng: v.currentLng ?? GREEN_UNIVERSITY_CENTER[1] + (Math.cos(i * 1.7) * 0.03),
  }))
}

// Dynamically import LeafletMap (client-only)
const LeafletMap = dynamic(() => import("@/components/admin/leaflet-map"), { ssr: false })

export default function AdminMapClient({ vehicles, vehicleTypes }: Props) {
  const [selected, setSelected] = useState<VehicleWithType | null>(null)
  const [filterStatus, setFilterStatus] = useState("all")
  const [filterType, setFilterType] = useState("all")
  const [simVehicles, setSimVehicles] = useState(() => addMockGps(vehicles))
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)

  const filtered = simVehicles.filter((v) => {
    const statusOk = filterStatus === "all" || v.status === filterStatus
    const typeOk = filterType === "all" || v.vehicleType.id === filterType
    return statusOk && typeOk
  })

  const simulateMovement = useCallback(() => {
    setSimVehicles((prev) =>
      prev.map((v) => ({
        ...v,
        currentLat: (v.currentLat ?? GREEN_UNIVERSITY_CENTER[0]) + (Math.random() - 0.5) * 0.001,
        currentLng: (v.currentLng ?? GREEN_UNIVERSITY_CENTER[1]) + (Math.random() - 0.5) * 0.001,
      }))
    )
    setLastUpdated(new Date())
  }, [])

  useEffect(() => {
    setLastUpdated(new Date())
  }, [])

  useEffect(() => {
    const interval = setInterval(simulateMovement, 5000)
    return () => clearInterval(interval)
  }, [simulateMovement])

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-green-900">Live Vehicle Map</h1>
          <p className="text-green-600 text-sm mt-1 flex items-center gap-2">
            <RefreshCw className="w-3.5 h-3.5" />
            Last updated: {lastUpdated ? lastUpdated.toLocaleTimeString() : "—"} · GPS simulated every 5s
          </p>
        </div>
        <Button
          variant="outline"
          onClick={simulateMovement}
          className="border-green-200 text-green-700 hover:bg-green-50 rounded-xl gap-2"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh Now
        </Button>
      </div>

      <div className="flex flex-wrap gap-3 mb-5">
        <Select value={filterStatus} onValueChange={(v) => setFilterStatus(v ?? "all")}>
          <SelectTrigger className="rounded-xl border-green-200 w-44">
            <SelectValue placeholder="All statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="AVAILABLE">Available</SelectItem>
            <SelectItem value="PENDING">Pending</SelectItem>
            <SelectItem value="RESERVED">Reserved</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filterType} onValueChange={(v) => setFilterType(v ?? "all")}>
          <SelectTrigger className="rounded-xl border-green-200 w-48">
            <SelectValue placeholder="All types" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            {vehicleTypes.map((vt) => (
              <SelectItem key={vt.id} value={vt.id}>{vt.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="flex items-center gap-2 text-xs text-gray-500 ml-auto">
          <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-green-500 inline-block" />Available</span>
          <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-amber-400 inline-block" />Pending</span>
          <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-red-500 inline-block" />Reserved</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3">
          <LeafletMap
            vehicles={filtered}
            center={GREEN_UNIVERSITY_CENTER}
            selected={selected}
            onSelect={(v) => setSelected(v)}
          />
        </div>

        <div className="space-y-3">
          <h3 className="font-bold text-green-900 text-sm">Fleet ({filtered.length})</h3>
          <div className="space-y-2 max-h-[480px] overflow-y-auto pr-1">
            {filtered.map((v) => (
              <motion.button
                key={v.id}
                whileHover={{ scale: 1.01 }}
                onClick={() => setSelected(selected?.id === v.id ? null : v)}
                className={cn(
                  "w-full text-left p-4 rounded-xl border transition-all",
                  selected?.id === v.id
                    ? "border-green-500 bg-green-50 shadow-sm"
                    : "border-green-100 bg-white hover:border-green-300 hover:shadow-sm"
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-green-900 text-sm">{v.vehicleId}</span>
                  </div>
                  <Badge variant="outline" className={cn("text-xs", STATUS_BADGE[v.status])}>
                    {v.status}
                  </Badge>
                </div>
                <p className="text-xs text-green-500 mt-1.5">{v.vehicleType.name}</p>
                {v.currentLat && v.currentLng && (
                  <p className="text-xs text-gray-400 mt-1 flex items-center gap-1">
                    <Navigation className="w-3 h-3" />
                    {v.currentLat.toFixed(4)}, {v.currentLng.toFixed(4)}
                  </p>
                )}
              </motion.button>
            ))}
          </div>
        </div>
      </div>

      {selected && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 bg-white rounded-2xl border border-green-200 shadow-sm p-5"
        >
          <h3 className="font-bold text-green-900 mb-3">
            {selected.vehicleId} — Live Details
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
            <div>
              <p className="text-xs text-green-500">Type</p>
              <p className="font-semibold text-green-900">{selected.vehicleType.name}</p>
            </div>
            <div>
              <p className="text-xs text-green-500">Status</p>
              <Badge variant="outline" className={STATUS_BADGE[selected.status]}>{selected.status}</Badge>
            </div>
            <div>
              <p className="text-xs text-green-500">Latitude</p>
              <p className="font-mono text-green-900">{selected.currentLat?.toFixed(5) ?? "—"}</p>
            </div>
            <div>
              <p className="text-xs text-green-500">Longitude</p>
              <p className="font-mono text-green-900">{selected.currentLng?.toFixed(5) ?? "—"}</p>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  )
}
