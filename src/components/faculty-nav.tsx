"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { signOut } from "next-auth/react"
import { motion } from "framer-motion"
import { Bus, LayoutDashboard, BookOpen, LogOut, Menu, X, User } from "lucide-react"
import { useState } from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/my-bookings", label: "My Bookings", icon: BookOpen },
  { href: "/profile", label: "Profile", icon: User },
]

interface FacultyNavProps {
  userName?: string | null
  userEmail?: string | null
  userImage?: string | null
}

export default function FacultyNav({ userName, userEmail, userImage }: FacultyNavProps) {
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)

  const initials = userName
    ?.split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2) ?? "U"

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-white/90 backdrop-blur-md border-b border-green-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
          <Link href="/dashboard" className="flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-xl gradient-brand flex items-center justify-center shadow group-hover:shadow-md transition-shadow">
              <Bus className="w-5 h-5 text-white" />
            </div>
            <div className="hidden sm:block">
              <p className="text-sm font-bold text-green-800 leading-none">Green University</p>
              <p className="text-xs text-green-600 leading-none mt-0.5">Transport System</p>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon
              const active = pathname === item.href || pathname.startsWith(item.href + "/")
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all",
                    active
                      ? "bg-green-600 text-white shadow-sm"
                      : "text-green-700 hover:bg-green-50 hover:text-green-900"
                  )}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </Link>
              )
            })}
          </nav>

          <div className="flex items-center gap-3">
            <Link href="/profile" className="hidden sm:flex items-center gap-2 rounded-xl hover:bg-green-50 px-2 py-1 transition-colors cursor-pointer">
              <Avatar className="h-8 w-8 border-2 border-green-200">
                {userImage ? (
                  <AvatarImage src={userImage} alt={userName ?? "User"} />
                ) : (
                  <AvatarFallback className="bg-green-100 text-green-700 text-xs font-bold">
                    {initials}
                  </AvatarFallback>
                )}
              </Avatar>
              <div className="hidden lg:block text-right">
                <p className="text-xs font-semibold text-green-900 leading-none">{userName}</p>
                <p className="text-xs text-green-500 leading-none mt-0.5">{userEmail}</p>
              </div>
            </Link>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="hidden md:flex text-green-600 hover:text-red-600 hover:bg-red-50 gap-1"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden lg:inline">Sign out</span>
            </Button>
            <button
              className="md:hidden p-2 rounded-lg text-green-700 hover:bg-green-50"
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
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-green-100 bg-white px-4 pb-4"
          >
            <div className="pt-3 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon
                const active = pathname === item.href
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium",
                      active ? "bg-green-600 text-white" : "text-green-700 hover:bg-green-50"
                    )}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </Link>
                )
              })}
              <button
                onClick={() => signOut({ callbackUrl: "/login" })}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 w-full"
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
