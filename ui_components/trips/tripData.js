import { get_all_vans_saved_by_user, get_rental_history, get_upcoming_rentals } from "../../apis"
import { countDays, today } from "../van/dates"
import { loadVans } from "../vans/vanStore"

// The trip calls hand back an error object instead of throwing it.
async function listFrom(call) {
    const result = await call()
    if (Array.isArray(result)) return result
    throw result ?? new Error("no list came back")
}

// The server sends midnight in GMT. Read as local time, that is the day before in the Americas.
function dayOf(value) {
    const date = new Date(value)
    return new Date(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate())
}

// Sorted by the visitor's own calendar, not the server's clock. The first and last
// day are part of the trip.
const whenIs = (first, last) => last < today() ? "past" : first > today() ? "coming" : "now"

// Everything on the Trips page. A list that could not be loaded is null, so one
// problem never hides the other two tabs.
export async function loadTrips() {
    const [vans, ...lists] = await Promise.allSettled([
        loadVans(),
        listFrom(get_upcoming_rentals),
        listFrom(get_rental_history),
        listFrom(get_all_vans_saved_by_user),
    ])
    if (lists.some(list => list.reason?.status === 401)) throw { loggedOut: true }
    if (vans.status === "rejected") throw vans.reason

    const byId = new Map(vans.value.map(van => [van._id, van]))
    // a van that is no longer listed leaves the trip without one
    const toTrip = (rental) => {
        const first = dayOf(rental.start_date)
        const last = dayOf(rental.end_date)
        return { id: rental._id, van: byId.get(rental.van_id) ?? null, first, last, days: countDays(first, last), when: whenIs(first, last) }
    }
    const [upcoming, history, saved] = lists.map(list => list.value ?? null)
    // around the first and last day the server can put a trip in either list, or in both
    const rentals = new Map([...(upcoming ?? []), ...(history ?? [])].map(rental => [rental._id, rental]))
    const trips = [...rentals.values()].map(toTrip)
    const only = (when) => trips.filter(trip => trip.when === when)

    return {
        now: only("now").sort((a, b) => a.last - b.last),
        coming: upcoming && only("coming").sort((a, b) => a.first - b.first),
        past: history && only("past").sort((a, b) => b.first - a.first),
        saved: saved && [...new Set(saved.map(item => item.van_id))].map(id => byId.get(id)).filter(Boolean),
    }
}

export const daysUntil = (date) => countDays(today(), date) - 1

// "In 12 days"
export function startsIn(date) {
    const days = daysUntil(date)
    return days <= 0 ? "Today" : days === 1 ? "Tomorrow" : `In ${days} days`
}
