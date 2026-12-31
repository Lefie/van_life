// Whole days in the visitor's own time zone.

const DAY = 24 * 60 * 60 * 1000

export const today = () => {
    const now = new Date()
    return new Date(now.getFullYear(), now.getMonth(), now.getDate())
}

// 2027-01-04, the format the booking API takes
export const toISO = (date) => [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
].join("-")

export const fromISO = (text) => {
    const [year, month, day] = text.split("-").map(Number)
    return new Date(year, month - 1, day)
}

// the first and last day both count
export const countDays = (first, last) => Math.round((last - first) / DAY) + 1

// true when any trip in the list shares a day with first to last
export const isTaken = (booked, first, last = first) => booked.some(trip => trip.first <= last && trip.last >= first)

const format = (options) => (date) => date.toLocaleDateString("en-US", options)
export const shortDay = format({ month: "short", day: "numeric" })
export const longDay = format({ weekday: "short", month: "long", day: "numeric" })
export const fullDay = format({ weekday: "long", month: "long", day: "numeric", year: "numeric" })
export const monthName = format({ month: "long", year: "numeric" })

export const range = (first, last) =>
    +first === +last ? shortDay(first) : `${shortDay(first)} to ${shortDay(last)}`

// "Jan 11 – 15, 2027", naming the month and year again only when they change
export function shortRange(first, last) {
    const sameYear = first.getFullYear() === last.getFullYear()
    const end = `, ${last.getFullYear()}`
    if (+first === +last) return shortDay(first) + end
    const start = shortDay(first) + (sameYear ? "" : `, ${first.getFullYear()}`)
    return `${start} – ${sameYear && first.getMonth() === last.getMonth() ? last.getDate() : shortDay(last)}${end}`
}

export const dollars = (amount) => `$${amount.toLocaleString("en-US")}`
export const dayCount = (n) => `${n} ${n === 1 ? "day" : "days"}`
