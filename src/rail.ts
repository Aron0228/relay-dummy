export const stations = ['Alder Central', 'Birch Junction', 'Cedar Quay', 'Hawthorn Park']

export const services = [
  { id: 'AR110', departure: '08:00', arrival: '11:45', changes: 1, fare: 30 },
  { id: 'AR214', departure: '08:45', arrival: '10:25', changes: 0, fare: 44 },
  { id: 'AR309', departure: '10:10', arrival: '12:00', changes: 0, fare: 38 },
  { id: 'AR414', departure: '11:00', arrival: '14:20', changes: 1, fare: 26 },
]

export type Service = (typeof services)[number]

export type Search = {
  from: string
  to: string
  departure: string
  returnDate: string
  roundTrip: boolean
  adults: number
  children: number
  seniors: number
}

export type Trip = {
  reference: string
  from: string
  to: string
  departure: string
  returnDate?: string
  status: 'Confirmed' | 'Completed' | 'Cancelled'
}

export function dateFromToday(offset: number) {
  const date = new Date()
  date.setDate(date.getDate() + offset)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function euros(amount: number) {
  return `€${amount.toFixed(2)}`
}

export function fareFor(service: Service, search: Search) {
  return service.fare * (search.adults + search.seniors + search.children * 0.5)
}

export function downloadTicket(trip: Trip, filename: string) {
  const ticket = [
    'Alder Rail',
    `Booking ${trip.reference}`,
    `${trip.from} → ${trip.to}`,
    trip.departure,
  ].join('\n')
  const url = URL.createObjectURL(new Blob([ticket], { type: 'text/plain' }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
