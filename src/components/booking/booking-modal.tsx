"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X, Calendar, Clock, MapPin, Users, ChevronRight, ChevronLeft, Loader2 } from "lucide-react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"
import SeatMap from "@/components/booking/seat-map"
import type { LayoutConfig } from "@/lib/vehicle-layouts"

interface Vehicle {
  id: string
  vehicleId: string
  status: string
}

interface VehicleType {
  id: string
  name: string
  slug: string
  totalSeats: number
  layoutConfig: unknown
}

interface Props {
  open: boolean
  onClose: () => void
  vehicle: Vehicle
  vehicleType: VehicleType
  userId: string
  bookedSeats?: string[]
  onSuccess: () => void
}

const schema = z.object({
  bookingDate: z.string().min(1, "Date is required"),
  startTime: z.string().min(1, "Start time is required"),
  endTime: z.string().min(1, "End time is required"),
  routeText: z.string().min(1, "Route is required"),
  notes: z.string().optional(),
})
type FormData = z.infer<typeof schema>

type Step = "form" | "seats"

export default function BookingModal({ open, onClose, vehicle, vehicleType, onSuccess, bookedSeats = [] }: Props) {
  const [step, setStep] = useState<Step>("form")
  const [selectedSeats, setSelectedSeats] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const isPartialBooking = bookedSeats.length > 0

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { startTime: "08:00", endTime: "16:00" },
  })

  const layout = vehicleType.layoutConfig as LayoutConfig | null

  const handleFormSubmit = () => {
    setStep("seats")
  }

  const handleFinalSubmit = async (data: FormData) => {
    setLoading(true)
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vehicleId: vehicle.id,
          bookingDate: data.bookingDate,
          startTime: data.startTime,
          endTime: data.endTime,
          seatsRequested: selectedSeats.length || 1,
          seatsBooked: selectedSeats,
          routeText: data.routeText,
          notes: data.notes || null,
        }),
      })
      if (res.ok) {
        onSuccess()
      } else {
        const json = await res.json()
        alert(json.error || "Booking failed")
      }
    } finally {
      setLoading(false)
    }
  }

  const today = new Date().toISOString().split("T")[0]

  // Auto-skip to seat selection for partial bookings
  useEffect(() => {
    if (open && isPartialBooking) {
      setStep("seats")
    } else if (open) {
      setStep("form")
    }
    setSelectedSeats([])
  }, [open, isPartialBooking])

  if (!open) return null

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
          onClick={(e) => e.target === e.currentTarget && onClose()}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="bg-white rounded-3xl shadow-2xl w-full max-w-xl max-h-[90vh] overflow-hidden flex flex-col"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-green-100 gradient-brand-soft">
              <div>
                <h2 className="text-lg font-bold text-green-900">
                  {step === "form" ? "Book Vehicle" : "Select Seats"}
                </h2>
                <p className="text-sm text-green-600">
                  {vehicleType.name} · {vehicle.vehicleId}
                </p>
              </div>
              <button onClick={onClose} className="p-2 rounded-xl hover:bg-green-100 text-green-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-y-auto flex-1 px-6 py-5">
              {step === "form" ? (
                <form id="booking-form" onSubmit={handleSubmit(handleFormSubmit)} className="space-y-5">
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2 text-green-700">
                      <Calendar className="w-4 h-4" />
                      Booking Date
                    </Label>
                    <Input
                      {...register("bookingDate")}
                      type="date"
                      min={today}
                      className="rounded-xl border-green-200 focus:border-green-500"
                    />
                    {errors.bookingDate && <p className="text-red-500 text-xs">{errors.bookingDate.message}</p>}
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="flex items-center gap-2 text-green-700">
                        <Clock className="w-4 h-4" />
                        Start Time
                      </Label>
                      <Input
                        {...register("startTime")}
                        type="time"
                        className="rounded-xl border-green-200 focus:border-green-500"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="flex items-center gap-2 text-green-700">
                        <Clock className="w-4 h-4" />
                        End Time
                      </Label>
                      <Input
                        {...register("endTime")}
                        type="time"
                        className="rounded-xl border-green-200 focus:border-green-500"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="flex items-center gap-2 text-green-700">
                      <MapPin className="w-4 h-4" />
                      Route
                    </Label>
                    <Input
                      {...register("routeText")}
                      placeholder="e.g. Campus → Uttara via Mirpur"
                      className="rounded-xl border-green-200 focus:border-green-500"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="flex items-center gap-2 text-green-700">
                      <Users className="w-4 h-4" />
                      Additional Notes (optional)
                    </Label>
                    <Textarea
                      {...register("notes")}
                      placeholder="Any special requirements?"
                      rows={3}
                      className="rounded-xl border-green-200 focus:border-green-500 resize-none"
                    />
                  </div>
                </form>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-green-600">
                      Selected: <span className="font-bold text-green-800">{selectedSeats.length} seat{selectedSeats.length !== 1 ? "s" : ""}</span>
                    </p>
                    <div className="flex items-center gap-3 text-xs">
                      <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-green-500 inline-block" />Available</span>
                      <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-cyan-500 inline-block" />Selected</span>
                      <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-red-200 border border-red-400 inline-block" />Booked</span>
                      <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-gray-300 inline-block" />Driver</span>
                    </div>
                  </div>
                  {layout ? (
                    <SeatMap
                      layout={layout}
                      selectedSeats={selectedSeats}
                      bookedSeats={bookedSeats}
                      onToggle={(id: string) =>
                        setSelectedSeats((prev) =>
                          prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
                        )
                      }
                    />
                  ) : (
                    <div className="text-center py-8 text-green-500">No layout available</div>
                  )}
                  <p className="text-xs text-gray-400 text-center">
                    {isPartialBooking
                      ? "Select from the remaining available seats. Date, time, and route are fixed by the existing booking."
                      : "Click seats to select/deselect. You can select multiple seats."}
                  </p>
                </div>
              )}
            </div>

            <div className="px-6 py-4 border-t border-green-100 flex items-center justify-between gap-3">
              {step === "seats" && !isPartialBooking && (
                <Button
                  variant="outline"
                  onClick={() => setStep("form")}
                  className="flex items-center gap-2 text-green-700 border-green-200 hover:bg-green-50 rounded-xl"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Back
                </Button>
              )}
              <div className={cn("flex gap-3", step === "form" && "ml-auto")}>
                <Button
                  variant="outline"
                  onClick={onClose}
                  className="border-green-200 text-green-700 hover:bg-green-50 rounded-xl"
                >
                  Cancel
                </Button>
                {step === "form" ? (
                  <Button
                    type="submit"
                    form="booking-form"
                    className="gradient-brand text-white flex items-center gap-2 rounded-xl"
                  >
                    Choose Seats
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                ) : (
                  <Button
                    onClick={isPartialBooking ? () => handleFinalSubmit({} as FormData) : handleSubmit(handleFinalSubmit)}
                    disabled={loading || selectedSeats.length === 0}
                    className="gradient-brand text-white flex items-center gap-2 rounded-xl"
                  >
                    {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                    {loading ? "Submitting…" : "Confirm Booking"}
                  </Button>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
