export type CellType = "seat" | "driver" | "aisle" | "empty"

export interface SeatCell {
  id: string
  type: CellType
}

export interface SeatRow {
  cells: SeatCell[]
}

export interface LayoutConfig {
  totalSeats: number
  rows: SeatRow[]
}

function seat(id: string): SeatCell { return { id, type: "seat" } }
function driver(): SeatCell { return { id: "DRIVER", type: "driver" } }
function aisle(): SeatCell { return { id: "AISLE", type: "aisle" } }

export const VEHICLE_LAYOUTS: Record<string, LayoutConfig> = {
  "private-car": {
    totalSeats: 5,
    rows: [
      { cells: [seat("A1"), driver()] },
      { cells: [seat("B1"), seat("B2"), seat("B3"), seat("B4")] },
    ],
  },

  "hiace": {
    totalSeats: 7,
    rows: [
      { cells: [seat("A1"), driver()] },
      { cells: [seat("B1"), seat("B2"), seat("B3")] },
      { cells: [seat("C1"), seat("C2"), seat("C3")] },
    ],
  },

  "coaster-bus": (() => {
    const rows: SeatRow[] = []
    const letters = ["A","B","C","D","E"]
    letters.forEach((r) => {
      rows.push({
        cells: [seat(`${r}L1`), seat(`${r}L2`), aisle(), seat(`${r}R1`), seat(`${r}R2`)],
      })
    })
    rows.push({ cells: [seat("Z1"), seat("Z2"), seat("Z3")] })
    return { totalSeats: 23, rows }
  })(),

  "regular-bus": (() => {
    const rows: SeatRow[] = []
    const letters = ["A","B","C","D","E","F","G","H","I","J"]
    letters.forEach((r) => {
      rows.push({
        cells: [seat(`${r}L1`), seat(`${r}L2`), aisle(), seat(`${r}R1`), seat(`${r}R2`)],
      })
    })
    rows.push({ cells: [seat("Z1"), seat("Z2"), seat("Z3"), seat("Z4"), seat("Z5")] })
    return { totalSeats: 45, rows }
  })(),

  "business-bus": (() => {
    const rows: SeatRow[] = []
    const letters = ["A","B","C","D","E"]
    letters.forEach((r) => {
      rows.push({
        cells: [seat(`${r}L1`), seat(`${r}L2`), aisle(), seat(`${r}R1`), seat(`${r}R2`), seat(`${r}R3`)],
      })
    })
    rows.push({
      cells: [seat("Z1"), seat("Z2"), seat("Z3"), seat("Z4"), seat("Z5"), seat("Z6")],
    })
    return { totalSeats: 31, rows }
  })(),

  "premium-ac-bus": (() => {
    const rows: SeatRow[] = []
    const letters = ["A","B","C","D","E","F","G","H","I","J","K","L","M"]
    letters.forEach((r) => {
      rows.push({
        cells: [seat(`${r}L1`), seat(`${r}L2`), aisle(), seat(`${r}R1`), seat(`${r}R2`)],
      })
    })
    rows.push({ cells: [seat("Z1"), seat("Z2"), seat("Z3"), seat("Z4")] })
    return { totalSeats: 56, rows }
  })(),
}
