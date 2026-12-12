"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Plus, Trash2, Route } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"

interface RouteItem {
  id: string
  name: string
  stops: string[]
  createdAt: string | Date
}

export default function AdminRoutesPage() {
  const [routes, setRoutes] = useState<RouteItem[]>([])
  const [loading, setLoading] = useState(true)
  const [name, setName] = useState("")
  const [stopsRaw, setStopsRaw] = useState("")
  const [adding, setAdding] = useState(false)
  const [deleting, setDeleting] = useState<string | null>(null)

  const fetchRoutes = async () => {
    const res = await fetch("/api/routes")
    if (res.ok) setRoutes(await res.json())
    setLoading(false)
  }

  useEffect(() => { fetchRoutes() }, [])

  const handleAdd = async () => {
    if (!name.trim()) { toast.error("Route name is required"); return }
    const stops = stopsRaw.split(",").map(s => s.trim()).filter(Boolean)
    setAdding(true)
    try {
      const res = await fetch("/api/routes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), stops }),
      })
      if (res.ok) {
        toast.success("Route added")
        setName("")
        setStopsRaw("")
        fetchRoutes()
      } else {
        const j = await res.json()
        toast.error(j.error || "Failed to add route")
      }
    } finally { setAdding(false) }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this route?")) return
    setDeleting(id)
    try {
      const res = await fetch("/api/routes", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      })
      if (res.ok) { toast.success("Route deleted"); fetchRoutes() }
      else toast.error("Failed to delete")
    } finally { setDeleting(null) }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-green-900">Route Management</h1>
        <p className="text-green-600 text-sm mt-1">{routes.length} route{routes.length !== 1 ? "s" : ""} defined</p>
      </div>

      <div className="bg-white rounded-2xl border border-green-100 shadow-sm p-6 mb-6">
        <h3 className="font-bold text-green-900 mb-4 flex items-center gap-2">
          <Plus className="w-4 h-4" /> Add New Route
        </h3>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Route Name</Label>
            <Input
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g. Campus → City Center"
              className="rounded-xl border-green-200"
            />
          </div>
          <div className="space-y-2">
            <Label>Stops (comma-separated)</Label>
            <Input
              value={stopsRaw}
              onChange={e => setStopsRaw(e.target.value)}
              placeholder="Main Gate, Library, Admin Block, City Hall"
              className="rounded-xl border-green-200"
            />
          </div>
          <Button
            onClick={handleAdd}
            disabled={adding}
            className="gradient-brand text-white rounded-xl"
          >
            {adding ? "Adding…" : "Add Route"}
          </Button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-green-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="text-center py-12 text-green-400">Loading routes…</div>
        ) : routes.length === 0 ? (
          <div className="text-center py-12">
            <Route className="w-8 h-8 text-green-300 mx-auto mb-2" />
            <p className="text-green-400">No routes defined yet</p>
          </div>
        ) : (
          <div className="divide-y divide-green-50">
            {routes.map((r) => {
              const stops = Array.isArray(r.stops) ? r.stops as string[] : []
              return (
                <motion.div
                  key={r.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex items-start justify-between p-5 hover:bg-green-50/50"
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-green-900">{r.name}</p>
                    {stops.length > 0 && (
                      <div className="flex items-center gap-1.5 flex-wrap mt-2">
                        {stops.map((stop, i) => (
                          <span key={i} className="flex items-center gap-1">
                            <span className="bg-green-100 text-green-700 text-xs px-2 py-0.5 rounded-lg">{stop}</span>
                            {i < stops.length - 1 && <span className="text-green-400">→</span>}
                          </span>
                        ))}
                      </div>
                    )}
                    <p className="text-xs text-green-400 mt-1">{new Date(r.createdAt).toLocaleDateString()}</p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleDelete(r.id)}
                    disabled={deleting === r.id}
                    className="border-red-200 text-red-600 hover:bg-red-50 rounded-lg ml-4 shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </motion.div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
