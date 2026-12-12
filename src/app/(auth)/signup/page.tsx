"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { motion } from "framer-motion"
import { Bus, Eye, EyeOff, Loader2 } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

const schema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  confirm: z.string(),
}).refine((d) => d.password === d.confirm, {
  message: "Passwords do not match",
  path: ["confirm"],
})
type FormData = z.infer<typeof schema>

export default function SignupPage() {
  const router = useRouter()
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) })

  const onSubmit = async (data: FormData) => {
    setLoading(true)
    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: data.name, email: data.email, password: data.password }),
      })
      const json = await res.json()
      if (!res.ok) {
        toast.error(json.error || "Registration failed")
      } else {
        toast.success("Account created! Please sign in.")
        router.push("/login")
      }
    } catch {
      toast.error("Something went wrong")
    } finally {
      setLoading(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-8 shadow-2xl"
    >
      <div className="text-center mb-6">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl gradient-brand mb-4 shadow-lg">
          <Bus className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-2xl font-bold text-white">Create Account</h1>
        <p className="text-green-200 mt-1 text-sm">Register with your university email</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-2">
          <Label className="text-green-100">Full Name</Label>
          <Input
            {...register("name")}
            placeholder="Dr. Jane Smith"
            className="bg-white/10 border-white/20 text-white placeholder:text-white/40 focus:border-cyan-400"
          />
          {errors.name && <p className="text-red-300 text-xs">{errors.name.message}</p>}
        </div>

        <div className="space-y-2">
          <Label className="text-green-100">University Email</Label>
          <Input
            {...register("email")}
            type="email"
            placeholder="you@green.edu"
            className="bg-white/10 border-white/20 text-white placeholder:text-white/40 focus:border-cyan-400"
          />
          {errors.email && <p className="text-red-300 text-xs">{errors.email.message}</p>}
        </div>

        <div className="space-y-2">
          <Label className="text-green-100">Password</Label>
          <div className="relative">
            <Input
              {...register("password")}
              type={showPassword ? "text" : "password"}
              placeholder="Min. 6 characters"
              className="bg-white/10 border-white/20 text-white placeholder:text-white/40 focus:border-cyan-400 pr-10"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-white/50 hover:text-white"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {errors.password && <p className="text-red-300 text-xs">{errors.password.message}</p>}
        </div>

        <div className="space-y-2">
          <Label className="text-green-100">Confirm Password</Label>
          <Input
            {...register("confirm")}
            type="password"
            placeholder="Repeat password"
            className="bg-white/10 border-white/20 text-white placeholder:text-white/40 focus:border-cyan-400"
          />
          {errors.confirm && <p className="text-red-300 text-xs">{errors.confirm.message}</p>}
        </div>

        <Button
          type="submit"
          disabled={loading}
          className="w-full gradient-brand hover:opacity-90 text-white font-semibold py-3 rounded-xl shadow-lg"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
          {loading ? "Creating account…" : "Create Account"}
        </Button>
      </form>

      <p className="text-center text-green-200 text-sm mt-6">
        Already have an account?{" "}
        <Link href="/login" className="text-cyan-300 hover:text-cyan-200 font-medium underline underline-offset-2">
          Sign in
        </Link>
      </p>
    </motion.div>
  )
}
