import React, { useEffect, useLayoutEffect, useRef, useState } from "react"
import { isCalm } from "../landing/scroll"

const FADE = 600

// The grid of cards. A card taken out of items fades away, then the ones after it
// slide over to fill the gap. items: [{ id, card }]. empty shows once none are left.
export default function Gallery({ items, empty }) {
    const list = useRef(null)
    const latest = useRef(items)
    latest.current = items
    const [kept, setKept] = useState(items)
    const places = useRef(null)
    const lostFocus = useRef(false)

    const here = new Set(items.map(item => item.id))
    const shown = [...items]
    kept.forEach((item, i) => { if (!here.has(item.id)) shown.splice(i, 0, { ...item, leaving: true }) })
    const ids = items.map(item => item.id).join()

    useEffect(() => {
        const leaving = kept.some(item => !here.has(item.id))
        const timer = setTimeout(() => {
            const cards = [...(list.current?.children ?? [])]
            places.current = new Map(cards.map(card => [card.dataset.id, card.getBoundingClientRect()]))
            lostFocus.current = cards.some(card => card.className === "leaving" && card.contains(document.activeElement))
            setKept(latest.current)
        }, leaving && !isCalm() ? FADE : 0)
        return () => clearTimeout(timer)
    }, [ids])

    useLayoutEffect(() => {
        const before = places.current
        places.current = null
        if (before && !isCalm()) {
            for (const card of list.current?.children ?? []) {
                const was = before.get(card.dataset.id)
                const is = card.getBoundingClientRect()
                if (!was || (was.left === is.left && was.top === is.top)) continue
                card.animate(
                    [{ transform: `translate(${was.left - is.left}px, ${was.top - is.top}px)` }, { transform: "none" }],
                    { duration: FADE, easing: "cubic-bezier(.4,0,.2,1)" },
                )
            }
        }
        // keyboard users carry on from the open tab when the button they pressed is gone
        if (lostFocus.current) document.querySelector(".triptabs [aria-current]")?.focus({ preventScroll: true })
        lostFocus.current = false
    }, [kept])

    if (shown.length === 0) return <div className="fade">{empty}</div>
    return (
        <ul className="set" ref={list}>
            {shown.map(({ id, card, leaving }) => <li key={id} data-id={id} className={leaving ? "leaving" : undefined}>{card}</li>)}
        </ul>
    )
}
