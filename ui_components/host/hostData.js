import { getVansHost, get_host_rentals, get_inbox } from "../../apis"
import { countDays, fromISO, shortDay, today } from "../van/dates"

// when: past, now or coming, by the visitor's own calendar. The first and last day are part of the trip.
function toTrip(rental, van) {
    const first = fromISO(rental.start_date)
    const last = fromISO(rental.end_date)
    const days = countDays(first, last)
    const price = Number(rental.price) || 0
    return {
        id: rental._id,
        van: van ?? { _id: rental.van_id, name: rental.van_name ?? "Van no longer listed", gone: true },
        who: rental.traveler ?? "A traveler",
        first, last, days, price,
        total: price * days,
        when: last < today() ? "past" : first > today() ? "coming" : "now",
    }
}

const toRequest = (asked) => ({
    id: asked._id,
    vanId: asked.van_id,
    who: asked.who ?? "A traveler",
    first: fromISO(asked.start_date),
    last: fromISO(asked.end_date),
})

// Everything the host pages show: their vans, the trips in them and the requests for
// them, soonest first.
export async function loadHost() {
    const [vans, rentals, inbox] = await Promise.all([getVansHost(), get_host_rentals(), get_inbox()])
    const byId = new Map(vans.map(van => [van._id, van]))
    return {
        vans,
        trips: rentals.map(rental => toTrip(rental, byId.get(rental.van_id))).sort((a, b) => a.first - b.first),
        requests: inbox.requests.map(toRequest).sort((a, b) => a.first - b.first),
    }
}

// "Back Jan 1", "Next trip Jan 8" or "No trips booked"
export function vanStatus(van, trips) {
    const next = trips.find(trip => trip.van._id === van._id && trip.when !== "past")
    if (!next) return "No trips booked"
    return next.when === "now" ? `Back ${shortDay(next.last)}` : `Next trip ${shortDay(next.first)}`
}

// How far along a trip is: { day: 3, left: 2, share: 60 }
export function progress(trip) {
    const day = countDays(trip.first, today())
    return { day, left: trip.days - day, share: 100 * day / trip.days }
}

export const backIn = (left) => left <= 0 ? "Back today" : `Back in ${left} ${left === 1 ? "day" : "days"}`
export const count = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`
