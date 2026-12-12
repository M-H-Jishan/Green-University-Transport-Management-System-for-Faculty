import { PrismaClient, Prisma } from "@prisma/client"
import bcrypt from "bcryptjs"
import { VEHICLE_LAYOUTS } from "../src/lib/vehicle-layouts"

const prisma = new PrismaClient()

async function main() {
  console.log("🌱 Seeding database…")

  const adminHash = await bcrypt.hash("admin123", 12)
  const facultyHash = await bcrypt.hash("faculty123", 12)

  const admin = await prisma.user.upsert({
    where: { email: "admin@green.edu" },
    update: {},
    create: {
      name: "System Admin",
      email: "admin@green.edu",
      passwordHash: adminHash,
      role: "ADMIN",
    },
  })
  console.log("✅ Admin created:", admin.email)

  const facultyUsers = [
    { name: "Dr. Rahman", email: "dr.rahman@green.edu" },
    { name: "Prof. Hasan", email: "prof.hasan@green.edu" },
    { name: "Dr. Sharmin", email: "dr.sharmin@green.edu" },
    { name: "Prof. Khan", email: "prof.khan@green.edu" },
    { name: "Dr. Ahmed", email: "dr.ahmed@green.edu" },
    { name: "Prof. Karim", email: "prof.karim@green.edu" },
    { name: "Dr. Zaman", email: "dr.zaman@green.edu" },
    { name: "Prof. Akhtar", email: "prof.akhtar@green.edu" },
  ]

  const facultyIds: string[] = []
  for (const f of facultyUsers) {
    const user = await prisma.user.upsert({
      where: { email: f.email },
      update: {},
      create: {
        name: f.name,
        email: f.email,
        passwordHash: facultyHash,
        role: "FACULTY",
      },
    })
    facultyIds.push(user.id)
  }
  console.log(`✅ Faculty users created: ${facultyUsers.length}`)

  const vehicleTypes = [
    {
      name: "Private Car",
      slug: "private-car",
      totalSeats: 5,
      layoutConfig: VEHICLE_LAYOUTS["private-car"] as unknown as Prisma.InputJsonValue,
      description: "Comfortable private car for small groups",
      icon: "car",
    },
    {
      name: "Hiace",
      slug: "hiace",
      totalSeats: 7,
      layoutConfig: VEHICLE_LAYOUTS["hiace"] as unknown as Prisma.InputJsonValue,
      description: "Hiace van for small to medium groups",
      icon: "van",
    },
    {
      name: "Coaster Bus",
      slug: "coaster-bus",
      totalSeats: 23,
      layoutConfig: VEHICLE_LAYOUTS["coaster-bus"] as unknown as Prisma.InputJsonValue,
      description: "Coaster bus for medium-sized groups",
      icon: "bus",
    },
    {
      name: "Regular Bus",
      slug: "regular-bus",
      totalSeats: 45,
      layoutConfig: VEHICLE_LAYOUTS["regular-bus"] as unknown as Prisma.InputJsonValue,
      description: "Standard bus for large groups",
      icon: "bus",
    },
    {
      name: "Business Bus",
      slug: "business-bus",
      totalSeats: 31,
      layoutConfig: VEHICLE_LAYOUTS["business-bus"] as unknown as Prisma.InputJsonValue,
      description: "Business class bus with premium seating",
      icon: "bus",
    },
    {
      name: "Premium AC Bus",
      slug: "premium-ac-bus",
      totalSeats: 56,
      layoutConfig: VEHICLE_LAYOUTS["premium-ac-bus"] as unknown as Prisma.InputJsonValue,
      description: "Air-conditioned premium bus for large groups",
      icon: "bus",
    },
  ]

  const createdTypes: Record<string, string> = {}
  for (const vt of vehicleTypes) {
    const created = await prisma.vehicleType.upsert({
      where: { slug: vt.slug },
      update: {},
      create: vt,
    })
    createdTypes[vt.slug] = created.id
  }
  console.log("✅ Vehicle types created:", Object.keys(createdTypes).join(", "))

  const vehiclesData = [
    // Private Cars (5)
    { vehicleId: "GU-CAR-01", slug: "private-car", lat: 23.7861, lng: 90.4015 },
    { vehicleId: "GU-CAR-02", slug: "private-car", lat: 23.7873, lng: 90.3998 },
    { vehicleId: "GU-CAR-03", slug: "private-car", lat: 23.7850, lng: 90.4025 },
    { vehicleId: "GU-CAR-04", slug: "private-car", lat: 23.7888, lng: 90.4005 },
    { vehicleId: "GU-CAR-05", slug: "private-car", lat: 23.7832, lng: 90.4070 },
    // Hiace vans (6)
    { vehicleId: "GU-HIACE-01", slug: "hiace", lat: 23.7845, lng: 90.4032 },
    { vehicleId: "GU-HIACE-02", slug: "hiace", lat: 23.7855, lng: 90.4048 },
    { vehicleId: "GU-HIACE-03", slug: "hiace", lat: 23.7895, lng: 90.4012 },
    { vehicleId: "GU-HIACE-04", slug: "hiace", lat: 23.7820, lng: 90.4090 },
    { vehicleId: "GU-HIACE-05", slug: "hiace", lat: 23.7905, lng: 90.3980 },
    { vehicleId: "GU-HIACE-06", slug: "hiace", lat: 23.7810, lng: 90.4100 },
    // Coaster Buses (5)
    { vehicleId: "GU-COASTER-01", slug: "coaster-bus", lat: 23.7890, lng: 90.4020 },
    { vehicleId: "GU-COASTER-02", slug: "coaster-bus", lat: 23.7835, lng: 90.3985 },
    { vehicleId: "GU-COASTER-03", slug: "coaster-bus", lat: 23.7910, lng: 90.4050 },
    { vehicleId: "GU-COASTER-04", slug: "coaster-bus", lat: 23.7825, lng: 90.4110 },
    { vehicleId: "GU-COASTER-05", slug: "coaster-bus", lat: 23.7865, lng: 90.3955 },
    // Regular Buses (6)
    { vehicleId: "GU-BUS-01", slug: "regular-bus", lat: 23.7920, lng: 90.4010 },
    { vehicleId: "GU-BUS-02", slug: "regular-bus", lat: 23.7808, lng: 90.4055 },
    { vehicleId: "GU-BUS-03", slug: "regular-bus", lat: 23.7870, lng: 90.3970 },
    { vehicleId: "GU-BUS-04", slug: "regular-bus", lat: 23.7935, lng: 90.4080 },
    { vehicleId: "GU-BUS-05", slug: "regular-bus", lat: 23.7790, lng: 90.4120 },
    { vehicleId: "GU-BUS-06", slug: "regular-bus", lat: 23.7855, lng: 90.3940 },
    // Business Buses (4)
    { vehicleId: "GU-BBUS-01", slug: "business-bus", lat: 23.7900, lng: 90.4040 },
    { vehicleId: "GU-BBUS-02", slug: "business-bus", lat: 23.7840, lng: 90.4000 },
    { vehicleId: "GU-BBUS-03", slug: "business-bus", lat: 23.7885, lng: 90.4095 },
    { vehicleId: "GU-BBUS-04", slug: "business-bus", lat: 23.7815, lng: 90.4135 },
    // Premium AC Buses (4)
    { vehicleId: "GU-ACBUS-01", slug: "premium-ac-bus", lat: 23.7880, lng: 90.3960 },
    { vehicleId: "GU-ACBUS-02", slug: "premium-ac-bus", lat: 23.7815, lng: 90.4065 },
    { vehicleId: "GU-ACBUS-03", slug: "premium-ac-bus", lat: 23.7925, lng: 90.3990 },
    { vehicleId: "GU-ACBUS-04", slug: "premium-ac-bus", lat: 23.7780, lng: 90.4150 },
  ]

  for (const v of vehiclesData) {
    await prisma.vehicle.upsert({
      where: { vehicleId: v.vehicleId },
      update: {},
      create: {
        vehicleId: v.vehicleId,
        vehicleTypeId: createdTypes[v.slug],
        currentLat: v.lat,
        currentLng: v.lng,
        status: "AVAILABLE",
        isActive: true,
      },
    })
  }
  console.log("✅ Vehicles created:", vehiclesData.length)

  const routes = [
    { name: "Campus → Uttara", stops: ["Main Gate", "Mirpur 10", "Mirpur 1", "Uttara"] },
    { name: "Campus → Dhanmondi", stops: ["Main Gate", "Science Lab", "Farmgate", "Dhanmondi 27", "Dhanmondi 15"] },
    { name: "Campus → Motijheel", stops: ["Main Gate", "Mohakhali", "Farmgate", "Shahbag", "Motijheel"] },
    { name: "Campus → Gazipur", stops: ["Main Gate", "Tongi", "Board Bazar", "Gazipur Chowrasta"] },
    { name: "Campus → Mirpur", stops: ["Main Gate", "Kalyanpur", "Mirpur 2", "Mirpur 10", "Mirpur 12"] },
    { name: "Campus → Gulshan", stops: ["Main Gate", "Mohakhali", "Gulshan 1", "Gulshan 2"] },
  ]

  for (const r of routes) {
    const existing = await prisma.route.findFirst({ where: { name: r.name } })
    if (!existing) {
      await prisma.route.create({ data: r })
    }
  }
  console.log("✅ Routes created:", routes.length)

  const today = new Date()
  const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1)
  const dayAfter = new Date(); dayAfter.setDate(dayAfter.getDate() + 2)
  const inThreeDays = new Date(); inThreeDays.setDate(inThreeDays.getDate() + 3)
  const fmt = (d: Date) => d.toISOString().split("T")[0]

  const vehicleIds = await Promise.all(
    vehiclesData.map(async (v) => ({ key: v.vehicleId, id: (await prisma.vehicle.findUnique({ where: { vehicleId: v.vehicleId } }))!.id }))
  )
  const vMap = Object.fromEntries(vehicleIds.map(v => [v.key, v.id]))

  const bookingsData = [
    // Approved (RESERVED) bookings
    { vId: "GU-BUS-01", uIdx: 0, date: fmt(today), start: "08:00", end: "16:00", seats: 3, seatList: ["AL1", "AL2", "AR1"], status: "APPROVED", routeText: "Campus → Gazipur", notes: "Field trip to Gazipur factory" },
    { vId: "GU-CAR-01", uIdx: 1, date: fmt(today), start: "09:00", end: "13:00", seats: 2, seatList: ["A1", "B1"], status: "APPROVED", routeText: "Campus → Gulshan", notes: "Official meeting at Gulshan office" },
    { vId: "GU-HIACE-02", uIdx: 2, date: fmt(tomorrow), start: "07:00", end: "12:00", seats: 4, seatList: ["A1", "A2", "B1", "B2"], status: "APPROVED", routeText: "Campus → Dhanmondi", notes: "Conference at Dhanmondi" },
    { vId: "GU-COASTER-01", uIdx: 3, date: fmt(tomorrow), start: "06:00", end: "18:00", seats: 5, seatList: ["AL1", "AL2", "AL3", "AR1", "AR2"], status: "APPROVED", routeText: "Campus → Uttara", notes: "Student tour to Uttara sector" },
    { vId: "GU-ACBUS-01", uIdx: 4, date: fmt(dayAfter), start: "08:00", end: "20:00", seats: 10, seatList: ["AL1", "AL2", "AL3", "AL4", "AL5", "AR1", "AR2", "AR3", "AR4", "AR5"], status: "APPROVED", routeText: "Campus → Motijheel", notes: "Industrial visit to Motijheel" },
    { vId: "GU-BBUS-01", uIdx: 5, date: fmt(dayAfter), start: "10:00", end: "15:00", seats: 4, seatList: ["AL1", "AL2", "AR1", "AR2"], status: "APPROVED", routeText: "Campus → Mirpur", notes: "Guest faculty transport" },

    // Pending bookings
    { vId: "GU-CAR-03", uIdx: 6, date: fmt(tomorrow), start: "10:00", end: "14:00", seats: 2, seatList: ["A1", "B1"], status: "PENDING", routeText: "Campus → Mirpur", notes: "Lab equipment pickup from Mirpur" },
    { vId: "GU-HIACE-04", uIdx: 7, date: fmt(dayAfter), start: "08:00", end: "17:00", seats: 5, seatList: ["A1", "A2", "A3", "B1", "B2"], status: "PENDING", routeText: "Campus → Gazipur", notes: "Sports team transport to Gazipur" },
    { vId: "GU-BUS-03", uIdx: 0, date: fmt(inThreeDays), start: "06:00", end: "22:00", seats: 8, seatList: ["AL1", "AL2", "AL3", "AL4", "AR1", "AR2", "AR3", "AR4"], status: "PENDING", routeText: "Campus → Dhanmondi", notes: "Cultural program at Dhanmondi" },
    { vId: "GU-COASTER-03", uIdx: 2, date: fmt(tomorrow), start: "09:00", end: "12:00", seats: 3, seatList: ["AL1", "AL2", "AR1"], status: "PENDING", routeText: "Campus → Gulshan", notes: "Seminar at Gulshan campus" },
    { vId: "GU-ACBUS-02", uIdx: 3, date: fmt(dayAfter), start: "07:00", end: "19:00", seats: 6, seatList: ["AL1", "AL2", "AL3", "AR1", "AR2", "AR3"], status: "PENDING", routeText: "Campus → Uttara", notes: "Conference trip to Uttara" },
  ]

  let bookingCount = 0
  for (const b of bookingsData) {
    const existing = await prisma.booking.findFirst({
      where: { vehicleId: vMap[b.vId], userId: facultyIds[b.uIdx], routeText: b.routeText },
    })
    if (!existing) {
      await prisma.booking.create({
        data: {
          vehicleId: vMap[b.vId],
          userId: facultyIds[b.uIdx],
          bookingDate: new Date(b.date),
          startTime: b.start,
          endTime: b.end,
          seatsRequested: b.seats,
          seatsBooked: b.seatList,
          status: b.status as "PENDING" | "APPROVED",
          routeText: b.routeText,
          notes: b.notes,
        },
      })
      bookingCount++
    }
  }

  // Update vehicle statuses to match their bookings
  await prisma.vehicle.updateMany({ where: { vehicleId: { in: ["GU-BUS-01", "GU-CAR-01", "GU-HIACE-02", "GU-COASTER-01", "GU-ACBUS-01", "GU-BBUS-01"] } }, data: { status: "RESERVED" } })
  await prisma.vehicle.updateMany({ where: { vehicleId: { in: ["GU-CAR-03", "GU-HIACE-04", "GU-BUS-03", "GU-COASTER-03", "GU-ACBUS-02"] } }, data: { status: "PENDING" } })
  console.log(`✅ Sample bookings created: ${bookingCount}`)

  console.log("\n🎉 Seeding complete!")
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
  console.log("  Admin:   admin@green.edu / admin123")
  console.log("  Faculty: dr.rahman@green.edu / faculty123")
  console.log("  Faculty: prof.hasan@green.edu / faculty123")
  console.log("  Faculty: dr.sharmin@green.edu / faculty123")
  console.log("  Faculty: prof.khan@green.edu / faculty123")
  console.log("  Faculty: dr.ahmed@green.edu / faculty123")
  console.log("  Faculty: prof.karim@green.edu / faculty123")
  console.log("  Faculty: dr.zaman@green.edu / faculty123")
  console.log("  Faculty: prof.akhtar@green.edu / faculty123")
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())
