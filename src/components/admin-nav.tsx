"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { signOut } from "next-auth/react"
import { motion } from "framer-motion"
import {
  Bus, LayoutDashboard, CalendarCheck, Users, Map, Route, LogOut, Menu, X, ShieldCheck, User,
} from "lucide-react"
import { useState } from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"

const navItems = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/vehicles", label: "Vehicles", icon: Bus },
  { href: "/admin/bookings", label: "Bookings", icon: CalendarCheck },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/routes", label: "Routes", icon: Route },
  { href: "/admin/map", label: "Live Map", icon: Map },
  { href: "/admin/profile", label: "Profile", icon: User },
]

interface AdminNavProps {
  userName?: string | null
  userImage?: string | null
  pendingCount?: number
}

export default function AdminNav({ userName, userImage, pendingCount = 0 }: AdminNavProps) {
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)

  const initials = userName
    ?.split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2) ?? "A"

  const isActive = (item: typeof navItems[0]) =>
    item.exact ? pathname === item.href : pathname.startsWith(item.href)

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-green-900/95 backdrop-blur-md border-b border-green-800 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
          <Link href="/admin" className="flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center border border-white/20 group-hover:bg-white/20 transition-colors">
              <ShieldCheck className="w-5 h-5 text-cyan-300" />
            </div>
            <div className="hidden sm:block">
              <p className="text-sm font-bold text-white leading-none">Admin Panel</p>
              <p className="text-xs text-green-300 leading-none mt-0.5">Green University Transport</p>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-0.5">
            {navItems.map((item) => {
              const Icon = item.icon
              const active = isActive(item)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all relative",
                    active
                      ? "bg-white/15 text-white"
                      : "text-green-300 hover:bg-white/10 hover:text-white"
                  )}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                  {item.href === "/admin/bookings" && pendingCount > 0 && (
                    <Badge className="bg-amber-400 text-amber-900 text-xs px-1.5 py-0 ml-0.5 font-bold">
                      {pendingCount}
                    </Badge>
                  )}
                </Link>
              )
            })}
          </nav>

          <div className="flex items-center gap-3">
            <Link href="/admin/profile" className="hidden sm:flex items-center gap-2 rounded-xl hover:bg-white/10 px-2 py-1 transition-colors cursor-pointer">
              <Avatar className="h-8 w-8 border-2 border-white/20">
                {userImage ? (
                  <AvatarImage src={userImage} alt={userName ?? "Admin"} />
                ) : (
                  <AvatarFallback className="bg-cyan-600 text-white text-xs font-bold">
                    {initials}
                  </AvatarFallback>
                )}
              </Avatar>
              <span className="hidden lg:block text-sm font-medium text-white">{userName}</span>
            </Link>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="hidden lg:flex text-green-300 hover:text-white hover:bg-white/10 gap-1"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden xl:inline">Sign out</span>
            </Button>
            <button
              className="lg:hidden p-2 rounded-lg text-green-300 hover:bg-white/10"
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            className="lg:hidden border-t border-green-800 bg-green-900 px-4 pb-4"
          >
            <div className="pt-3 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon
                const active = isActive(item)
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium",
                      active ? "bg-white/15 text-white" : "text-green-300 hover:bg-white/10 hover:text-white"
                    )}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                    {item.href === "/admin/bookings" && pendingCount > 0 && (
                      <Badge className="bg-amber-400 text-amber-900 text-xs px-1.5 py-0 ml-auto">{pendingCount}</Badge>
                    )}
                  </Link>
                )
              })}
              <button
                onClick={() => signOut({ callbackUrl: "/login" })}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-red-400 hover:bg-white/10 w-full"
              >
                <LogOut className="w-4 h-4" />
                Sign out
              </button>
            </div>
          </motion.div>
        )}
      </header>
    </>
  )
}
