"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { Plus, Trash2, RefreshCw, Search, Bus } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"
import { toast } from "sonner"
import { useRouter } from "next/navigation"
import { cn } from "@/lib/utils"

type VehicleStatus = "AVAILABLE" | "PENDING" | "RESERVED"

interface Vehicle {
  id: string
  vehicleId: string
  status: VehicleStatus
  isActive: boolean
  vehicleType: { id: string; name: string }
}

interface VehicleType {
  id: string
  name: string
  slug: string
  totalSeats: number
}

interface Props {
  vehicles: Vehicle[]
  vehicleTypes: VehicleType[]
}

const STATUS_COLORS: Record<VehicleStatus, string> = {
  AVAILABLE: "bg-green-100 text-green-700 border-green-200",
  PENDING: "bg-amber-100 text-amber-700 border-amber-200",
  RESERVED: "bg-red-100 text-red-700 border-red-200",
}

export default function AdminVehiclesClient({ vehicles, vehicleTypes }: Props) {
  const router = useRouter()
  const [search, setSearch] = useState("")
  const [showAdd, setShowAdd] = useState(false)
  const [newVehicleId, setNewVehicleId] = useState("")
  const [newTypeId, setNewTypeId] = useState("")
  const [adding, setAdding] = useState(false)
  const [deleting, setDeleting] = useState<string | null>(null)
  const [restoring, setRestoring] = useState<string | null>(null)

  const filtered = vehicles.filter(
    (v) =>
      v.vehicleId.toLowerCase().includes(search.toLowerCase()) ||
      v.vehicleType.name.toLowerCase().includes(search.toLowerCase())
  )

  const handleAdd = async () => {
    if (!newVehicleId.trim() || !newTypeId) {
      toast.error("Fill in all fields")
      return
    }
    setAdding(true)
    try {
      const res = await fetch("/api/vehicles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ vehicleId: newVehicleId.trim(), vehicleTypeId: newTypeId }),
      })
      if (res.ok) {
        toast.success("Vehicle added")
        setNewVehicleId("")
        setNewTypeId("")
        setShowAdd(false)
        router.refresh()
      } else {
        const j = await res.json()
        toast.error(j.error || "Failed to add")
      }
    } finally {
      setAdding(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Deactivate this vehicle?")) return
    setDeleting(id)
    try {
      const res = await fetch(`/api/vehicles/${id}`, { method: "DELETE" })
      if (res.ok) { toast.success("Vehicle deactivated"); router.refresh() }
      else toast.error("Failed to deactivate")
    } finally { setDeleting(null) }
  }

  const handleRestore = async (id: string) => {
    setRestoring(id)
    try {
      const res = await fetch(`/api/vehicles/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: true }),
      })
      if (res.ok) { toast.success("Vehicle restored"); router.refresh() }
      else toast.error("Failed to restore")
    } finally { setRestoring(null) }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-green-900">Vehicle Management</h1>
          <p className="text-green-600 text-sm mt-1">{vehicles.filter(v => v.isActive).length} active vehicles</p>
        </div>
        <Button
          onClick={() => setShowAdd(!showAdd)}
          className="gradient-brand text-white rounded-xl gap-2"
        >
          <Plus className="w-4 h-4" />
          Add Vehicle
        </Button>
      </div>

      {showAdd && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl border border-green-200 shadow-sm p-6 mb-6"
        >
          <h3 className="font-bold text-green-900 mb-4">Add New Vehicle</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Vehicle ID / Plate</Label>
              <Input
                value={newVehicleId}
                onChange={(e) => setNewVehicleId(e.target.value)}
                placeholder="e.g. GU-BUS-01"
                className="rounded-xl border-green-200"
              />
            </div>
            <div className="space-y-2">
              <Label>Vehicle Type</Label>
              <Select value={newTypeId} onValueChange={(v) => setNewTypeId(v ?? "")}>
                <SelectTrigger className="rounded-xl border-green-200 w-full">
                  <SelectValue placeholder="Select type…" />
                </SelectTrigger>
                <SelectContent>
                  {vehicleTypes.map((vt) => (
                    <SelectItem key={vt.id} value={vt.id}>
                      {vt.name} ({vt.totalSeats} seats)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end gap-2">
              <Button
                onClick={handleAdd}
                disabled={adding}
                className="gradient-brand text-white rounded-xl flex-1"
              >
                {adding ? "Adding…" : "Add Vehicle"}
              </Button>
              <Button variant="outline" onClick={() => setShowAdd(false)} className="rounded-xl border-green-200">
                Cancel
              </Button>
            </div>
          </div>
        </motion.div>
      )}

      <div className="bg-white rounded-2xl border border-green-100 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-green-100">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search vehicles…"
              className="pl-9 rounded-xl border-green-200"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-green-100 bg-green-50/50">
                <th className="text-left px-5 py-3 text-xs font-semibold text-green-600 uppercase tracking-wide">Vehicle ID</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-green-600 uppercase tracking-wide">Type</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-green-600 uppercase tracking-wide">Status</th>
                <th className="text-left px-5 py-3 text-xs font-semibold text-green-600 uppercase tracking-wide">Active</th>
                <th className="text-right px-5 py-3 text-xs font-semibold text-green-600 uppercase tracking-wide">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-green-50">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-12 text-green-400">
                    <Bus className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    No vehicles found
                  </td>
                </tr>
              ) : (
                filtered.map((v) => (
                  <motion.tr
                    key={v.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className={cn("hover:bg-green-50/50", !v.isActive && "opacity-50")}
                  >
                    <td className="px-5 py-4 font-bold text-green-900">{v.vehicleId}</td>
                    <td className="px-5 py-4 text-green-700">{v.vehicleType.name}</td>
                    <td className="px-5 py-4">
                      <Badge variant="outline" className={STATUS_COLORS[v.status]}>{v.status}</Badge>
                    </td>
                    <td className="px-5 py-4">
                      <span className={cn("text-xs font-medium", v.isActive ? "text-green-600" : "text-gray-400")}>
                        {v.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        {v.isActive ? (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleDelete(v.id)}
                            disabled={deleting === v.id}
                            className="border-red-200 text-red-600 hover:bg-red-50 rounded-lg h-8 px-3 gap-1 text-xs"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            {deleting === v.id ? "…" : "Deactivate"}
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleRestore(v.id)}
                            disabled={restoring === v.id}
                            className="border-green-200 text-green-600 hover:bg-green-50 rounded-lg h-8 px-3 gap-1 text-xs"
                          >
                            <RefreshCw className="w-3.5 h-3.5" />
                            {restoring === v.id ? "…" : "Restore"}
                          </Button>
                        )}
                      </div>
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
