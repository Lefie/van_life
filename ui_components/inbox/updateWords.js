import { dollars, fromISO, shortRange } from "../van/dates"

// Why a host called something off. The server stores the key.
export const CANCEL_REASONS = [
    ["repairs", "The van needs repairs", "because the van needs repairs"],
    ["dates", "The dates no longer work", "because the dates no longer work"],
    ["other", "Something came up", "because something came up"],
]
export const REMOVE_REASONS = [
    ["repairs", "It needs repairs", "because it needs repairs"],
    ["sold", "I sold it", "because it was sold"],
    ["break", "I’m taking a break from hosting", "because they’re taking a break from hosting"],
]
const because = (reasons, key) => reasons.find(([name]) => name === key)?.[2] ?? ""
const sentence = (...parts) => parts.filter(Boolean).join(" ") + "."

const ANOTHER = { to: "/vans", label: "Find another van" }

// Puts one update into words: { title, body, refund, link }
export function wordsFor(update, home) {
    const who = update.who ?? "The host"
    const van = update.van_name ?? "a van"
    const dates = shortRange(fromISO(update.start_date), fromISO(update.end_date))
    const total = dollars(update.total ?? 0)

    switch (update.kind) {
        // for travelers
        case "accepted":
            return { title: `${who} said yes`, body: `Your trip in ${van} is booked for ${dates}. You paid ${total}.`, link: { to: home, label: "See your trips" } }
        case "declined":
            return { title: `${who} can’t do those dates`, body: `Your request for ${van}, ${dates}, was declined.`, link: ANOTHER }
        case "taken":
            return { title: "Those days are taken", body: `${van} is no longer free for ${dates}.`, link: ANOTHER }
        case "unanswered":
            return { title: "No answer in time", body: `${who} didn’t answer your request for ${van}, ${dates}.`, link: ANOTHER }
        case "host_canceled":
            return { title: "Your trip is canceled", body: `Sorry, ${sentence(`${who} canceled your trip in ${van} on ${dates}`, because(CANCEL_REASONS, update.reason))}`, refund: total, link: ANOTHER }
        case "van_removed":
            return { title: "Your trip is canceled", body: `Sorry, ${sentence(`${who} can no longer rent out ${van}`, because(REMOVE_REASONS, update.reason))} Your trip on ${dates} is canceled.`, refund: total, link: ANOTHER }
        case "request_removed":
            return { title: "Your request is canceled", body: `Sorry, ${sentence(`${who} can no longer rent out ${van}`, because(REMOVE_REASONS, update.reason))}`, link: ANOTHER }
        // for hosts
        case "trip_canceled":
            return { title: `${update.who ?? "A traveler"} canceled a trip`, body: `${van}, ${dates}.` }
        case "request_withdrawn":
            return { title: `${update.who ?? "A traveler"} took back a request`, body: `${van}, ${dates}.` }
        default:
            return { title: van, body: dates }
    }
}

// "Emily", "Emily and Priya", "Emily, Priya and Jonah"
export const listNames = (names) => names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`

export function dayWord(text) {
    const date = new Date(text)
    return date.toDateString() === new Date().toDateString()
        ? "Today"
        : date.toLocaleDateString("en-US", { month: "short", day: "numeric", ...(date.getFullYear() !== new Date().getFullYear() && { year: "numeric" }) })
}
