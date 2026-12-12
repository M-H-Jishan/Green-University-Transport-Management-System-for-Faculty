"use client"

import { useState, useRef } from "react"
import { motion } from "framer-motion"
import { Camera, User, Mail, Briefcase, Building2, Save, Loader2, ArrowLeft, CheckCircle2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"
import { useRouter } from "next/navigation"
import Link from "next/link"

interface Props {
  userId: string
  initialName: string | null | undefined
  initialEmail: string | null | undefined
  initialImage: string | null | undefined
  initialDesignation: string | null | undefined
  initialDepartment: string | null | undefined
  role: "FACULTY" | "ADMIN"
}

export default function ProfileClient({
  initialName,
  initialEmail,
  initialImage,
  initialDesignation,
  initialDepartment,
  role,
}: Props) {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [name, setName] = useState(initialName ?? "")
  const [designation, setDesignation] = useState(initialDesignation ?? "")
  const [department, setDepartment] = useState(initialDepartment ?? "")
  const [image, setImage] = useState<string | null>(initialImage ?? null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)

  const initials = (initialName ?? "U")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.size > 20 * 1024 * 1024) {
      toast.error("Image must be less than 20MB")
      return
    }

    setSelectedFile(file)
    // Show local preview
    const reader = new FileReader()
    reader.onload = () => {
      setImage(reader.result as string)
    }
    reader.readAsDataURL(file)
  }

  const handleSave = async () => {
    setLoading(true)
    try {
      const formData = new FormData()
      formData.append("name", name)
      formData.append("designation", designation)
      formData.append("department", department)
      if (selectedFile) {
        formData.append("image", selectedFile)
      }

      const res = await fetch("/api/profile", {
        method: "PATCH",
        body: formData,
      })

      if (res.ok) {
        const updated = await res.json()
        setImage(updated.image)
        setSelectedFile(null)
        setName(updated.name)
        setDesignation(updated.designation ?? "")
        setDepartment(updated.department ?? "")
        toast.success("Profile updated successfully!")
        router.refresh()
      } else {
        let errorMsg = "Failed to update profile"
        try {
          const text = await res.text()
          if (text) errorMsg = JSON.parse(text).error || errorMsg
        } catch {}
        toast.error(errorMsg)
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-center mb-6">
        <Link href={role === "ADMIN" ? "/admin" : "/dashboard"}>
          <Button variant="ghost" size="sm" className="gap-2 text-green-700 hover:bg-green-50">
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Button>
        </Link>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-3xl shadow-sm border border-green-100 px-8 py-10"
      >
        {/* Avatar + upload */}
        <div className="flex flex-col items-center gap-4 mb-8">
          <div className="relative">
            <Avatar className="h-28 w-28 border-4 border-green-100 shadow-md">
              {image ? (
                <AvatarImage src={image} alt={name} />
              ) : (
                <AvatarFallback className="bg-green-100 text-green-700 text-3xl font-bold">
                  {initials}
                </AvatarFallback>
              )}
            </Avatar>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="absolute bottom-1 right-1 w-9 h-9 rounded-full bg-green-600 text-white flex items-center justify-center shadow-md hover:bg-green-700 transition-colors"
              title="Upload profile picture"
            >
              <Camera className="w-4 h-4" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />
          </div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-green-900">{name || "Your Name"}</h1>
            <Badge variant="outline" className="border-green-200 text-green-700 bg-green-50">
              {role === "ADMIN" ? "Administrator" : "Faculty"}
            </Badge>
          </div>
        </div>

        {/* Form fields */}
        <div className="space-y-6 max-w-md mx-auto">
          {/* Email (read-only) */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2 text-green-700">
              <Mail className="w-4 h-4" />
              Email
            </Label>
            <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-gray-50 border border-gray-200">
              <Mail className="w-4 h-4 text-gray-400" />
              <span className="text-gray-600 text-sm">{initialEmail}</span>
              <CheckCircle2 className="w-4 h-4 text-green-500 ml-auto" />
            </div>
            <p className="text-xs text-gray-400">Email cannot be changed</p>
          </div>

          {/* Name */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2 text-green-700">
              <User className="w-4 h-4" />
              Full Name
            </Label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="rounded-xl border-green-200 focus:border-green-500"
              placeholder="Your full name"
            />
          </div>

          {/* Designation */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2 text-green-700">
              <Briefcase className="w-4 h-4" />
              Designation
            </Label>
            <Input
              value={designation}
              onChange={(e) => setDesignation(e.target.value)}
              className="rounded-xl border-green-200 focus:border-green-500"
              placeholder="e.g. Professor, Lecturer, Assistant Professor"
            />
          </div>

          {/* Department */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2 text-green-700">
              <Building2 className="w-4 h-4" />
              Department
            </Label>
            <Input
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="rounded-xl border-green-200 focus:border-green-500"
              placeholder="e.g. Computer Science, Electrical Engineering"
            />
          </div>

          {/* Save button */}
          <div className="flex justify-center pt-4">
            <Button
              onClick={handleSave}
              disabled={loading}
              className="gradient-brand text-white rounded-xl gap-2 px-10"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              {loading ? "Saving…" : "Save Changes"}
            </Button>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
