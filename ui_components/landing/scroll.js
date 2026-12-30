import { useEffect, useLayoutEffect, useRef } from "react"

const query = (text) => window.matchMedia(text)

// less motion requested by the visitor
export const isCalm = () => query("(prefers-reduced-motion: reduce)").matches
// no scroll effects at all: less motion, or a very short screen
export const isFlat = () => query("(prefers-reduced-motion: reduce), (max-height: 560px)").matches
// tall and wide enough for the steps section to stay in place while it fills in
export const isPinned = () => query("(min-width: 761px) and (min-height: 724px)").matches && !isFlat()
export const isPhone = () => query("(max-width: 760px)").matches

export const clamp = (x) => Math.max(0, Math.min(1, x))

// Runs paint on scroll, on resize and after every render.
export function useScrollPaint(paint) {
    const latest = useRef(paint)
    latest.current = paint

    useLayoutEffect(() => { latest.current() })

    useEffect(() => {
        const run = () => latest.current()
        window.addEventListener("scroll", run, { passive: true })
        window.addEventListener("resize", run)
        return () => {
            window.removeEventListener("scroll", run)
            window.removeEventListener("resize", run)
        }
    }, [])
}

// How far a block has appeared, from 0 to 1. Slows down as it arrives.
export function setReveal(el, amount) {
    const eased = 1 - (1 - amount) * (1 - amount)
    el.revealed = eased
    el.style.setProperty("--e", eased.toFixed(3))
}

// Reveals a block as it enters the bottom of the screen.
export function revealOnEnter(el) {
    if (isFlat()) return setReveal(el, 1)
    const vh = window.innerHeight
    const top = el.getBoundingClientRect().top - (1 - (el.revealed ?? 1)) * 70
    setReveal(el, clamp((vh * 0.98 - top) / (vh * 0.4)))
}
