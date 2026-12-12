"use client"

import { useEffect, useRef } from "react"
import L from "leaflet"

type VehicleStatus = "AVAILABLE" | "PENDING" | "RESERVED"

interface VehicleWithType {
  id: string
  vehicleId: string
  status: VehicleStatus
  currentLat?: number | null
  currentLng?: number | null
  vehicleType: { id: string; name: string; slug: string }
}

interface Props {
  vehicles: VehicleWithType[]
  center: [number, number]
  selected: VehicleWithType | null
  onSelect: (v: VehicleWithType | null) => void
}

const STATUS_COLORS: Record<VehicleStatus, string> = {
  AVAILABLE: "#16a34a",
  PENDING: "#d97706",
  RESERVED: "#dc2626",
}

function createIcon(color: string, label: string, isSelected: boolean) {
  const size = isSelected ? 36 : 28
  const ring = isSelected ? "0 0 0 3px white, " : ""
  return L.divIcon({
    className: "custom-marker",
    html: `<div style="
      width: ${size}px;
      height: ${size}px;
      background: ${color};
      border-radius: 50%;
      border: 2px solid white;
      box-shadow: ${ring}0 2px 6px rgba(0,0,0,0.3);
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-size: ${isSelected ? 11 : 9}px;
      font-weight: bold;
      cursor: pointer;
    ">${label}</div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  })
}

export default function LeafletMap({ vehicles, center, selected, onSelect }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<L.Map | null>(null)
  const markersRef = useRef<Record<string, L.Marker>>({})

  // Init map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return

    const map = L.map(containerRef.current, {
      center,
      zoom: 14,
      zoomControl: true,
      attributionControl: true,
    })

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map)

    mapRef.current = map

    return () => {
      map.remove()
      mapRef.current = null
      markersRef.current = {}
    }
  }, [])

  // Update markers when vehicles change
  useEffect(() => {
    const map = mapRef.current
    if (!map) return

    // Remove old markers not in current list
    const currentIds = new Set(vehicles.map((v) => v.id))
    Object.entries(markersRef.current).forEach(([id, marker]) => {
      if (!currentIds.has(id)) {
        marker.remove()
        delete markersRef.current[id]
      }
    })

    // Add or update markers
    vehicles.forEach((v) => {
      if (!v.currentLat || !v.currentLng) return
      const latlng: L.LatLngExpression = [v.currentLat, v.currentLng]
      const isSelected = selected?.id === v.id
      const icon = createIcon(STATUS_COLORS[v.status], v.vehicleId.slice(-2), isSelected)

      const existing = markersRef.current[v.id]
      if (existing) {
        existing.setLatLng(latlng)
        existing.setIcon(icon)
      } else {
        const marker = L.marker(latlng, { icon }).addTo(map)
        marker.on("click", () => onSelect(selected?.id === v.id ? null : v))
        markersRef.current[v.id] = marker
      }
    })
  }, [vehicles, selected, onSelect])

  // Pan to selected
  useEffect(() => {
    if (!selected || !mapRef.current) return
    if (selected.currentLat && selected.currentLng) {
      mapRef.current.panTo([selected.currentLat, selected.currentLng], { animate: true })
    }
  }, [selected])

  return (
    <div
      ref={containerRef}
      className="h-[500px] rounded-2xl border border-green-100 shadow-sm overflow-hidden z-0"
    />
  )
}
