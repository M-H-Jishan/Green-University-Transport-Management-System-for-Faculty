"use client"

import { motion } from "framer-motion"
import { cn } from "@/lib/utils"
import type { LayoutConfig, SeatCell } from "@/lib/vehicle-layouts"

interface Props {
  layout: LayoutConfig
  selectedSeats: string[]
  bookedSeats?: string[]
  onToggle: (id: string) => void
  readOnly?: boolean
}

export default function SeatMap({ layout, selectedSeats, bookedSeats = [], onToggle, readOnly }: Props) {
  const renderCell = (cell: SeatCell) => {
    if (cell.type === "aisle") {
      return <div key={cell.id} className="w-4" />
    }

    if (cell.type === "driver") {
      return (
        <div
          key="driver"
          className="w-9 h-9 rounded-lg bg-gray-200 border-2 border-gray-300 flex items-center justify-center cursor-default"
          title="Driver seat"
        >
          <span className="text-gray-500 text-xs font-bold">D</span>
        </div>
      )
    }

    if (cell.type === "empty") {
      return <div key={cell.id} className="w-9 h-9" />
    }

    const isSelected = selectedSeats.includes(cell.id)
    const isBooked = bookedSeats.includes(cell.id)
    const isDisabled = isBooked || readOnly

    return (
      <motion.button
        key={cell.id}
        whileHover={!isDisabled ? { scale: 1.1 } : {}}
        whileTap={!isDisabled ? { scale: 0.95 } : {}}
        onClick={() => !isDisabled && onToggle(cell.id)}
        disabled={isDisabled}
        title={isBooked ? "Booked" : cell.id}
        className={cn(
          "w-9 h-9 rounded-lg border-2 text-xs font-semibold transition-colors relative",
          isBooked
            ? "bg-red-100 border-red-300 text-red-400 cursor-not-allowed"
            : isSelected
            ? "bg-cyan-500 border-cyan-600 text-white shadow-md shadow-cyan-200"
            : "bg-green-100 border-green-300 text-green-700 hover:bg-green-500 hover:text-white hover:border-green-600 cursor-pointer"
        )}
      >
        {cell.id.length <= 4 ? cell.id : cell.id.slice(-2)}
      </motion.button>
    )
  }

  return (
    <div className="flex flex-col items-center gap-2 py-4">
      <div className="bg-gray-100 rounded-full px-6 py-1.5 text-xs font-semibold text-gray-500 mb-2 tracking-widest uppercase">
        Front
      </div>
      <div className="flex flex-col gap-2 overflow-x-auto w-full items-center pb-2">
        {layout.rows.map((row, rowIdx) => (
          <div key={rowIdx} className="flex items-center gap-2">
            {row.cells.map((cell) => renderCell(cell))}
          </div>
        ))}
      </div>
      <div className="bg-gray-100 rounded-full px-6 py-1.5 text-xs font-semibold text-gray-500 mt-2 tracking-widest uppercase">
        Rear
      </div>
    </div>
  )
}
