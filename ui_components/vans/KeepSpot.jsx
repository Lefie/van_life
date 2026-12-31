import { useLayoutEffect, useRef } from "react"
import { useLocation, useNavigationType } from "react-router-dom"

const spots = new Map()

// true when there is a spot to go back to
export const hasSpot = (name) => spots.has(name)

// Remembers how far down a view was scrolled. Going back returns to that spot,
// anything else starts at the top. Give it a key so each view gets its own.
// ready: false while the view is still loading and too short to scroll back down.
export default function KeepSpot({ name, ready = true, children }) {
    const arrival = useNavigationType()
    const { state } = useLocation()
    const waiting = useRef(false)

    useLayoutEffect(() => {
        const goingBack = arrival === "POP" || state?.back
        if (goingBack && spots.has(name)) waiting.current = true
        else if (arrival !== "POP") window.scrollTo(0, 0)

        return () => {
            // left before it finished loading: keep the spot from last time
            if (!waiting.current) spots.set(name, window.scrollY)
            window.scrollTo(0, 0)
        }
    }, [])

    useLayoutEffect(() => {
        if (!ready || !waiting.current) return
        waiting.current = false
        window.scrollTo(0, spots.get(name))
    }, [ready])

    return children
}
