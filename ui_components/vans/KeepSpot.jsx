import { useLayoutEffect } from "react"
import { useLocation, useNavigationType } from "react-router-dom"

const spots = new Map()

// Remembers how far down a view was scrolled. Going back returns to that spot,
// anything else starts at the top. Give it a key so each view gets its own.
export default function KeepSpot({ name, children }) {
    const arrival = useNavigationType()
    const { state } = useLocation()

    useLayoutEffect(() => {
        const goingBack = arrival === "POP" || state?.back
        if (goingBack && spots.has(name)) window.scrollTo(0, spots.get(name))
        else if (arrival !== "POP") window.scrollTo(0, 0)

        return () => {
            spots.set(name, window.scrollY)
            window.scrollTo(0, 0)
        }
    }, [])

    return children
}
