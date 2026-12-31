// The three tabs of the Trips page. Each has its own address, so it can be
// linked to, refreshed and returned to with the browser's back button.
export const TABS = [
    { key: "coming", label: "Coming up", path: "" },
    { key: "saved", label: "Saved vans", path: "/saved" },
    { key: "past", label: "Past trips", path: "/rental_history" },
]

const TAB = /^(\/[^/]+)\/(saved|rental_history|upcoming_rental)\/?$/

// The address of the Trips page itself, whichever tab is open.
export const withoutTab = (pathname) => pathname.replace(TAB, "$1")

export function tabOf(pathname) {
    const open = pathname.match(TAB)?.[2]
    return open === "saved" ? "saved" : open === "rental_history" ? "past" : "coming"
}
