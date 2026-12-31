import React, { useCallback, useEffect, useRef, useState } from "react"
import { isCalm } from "../landing/scroll"
import { Arrow } from "../landing/icons"
import { ArrowBack } from "../van/icons"

// The months of all vans in a row. With more than three it scrolls sideways, and
// arrows appear in the heading, which is passed in as header(arrows).
export default function MonthCards({ header, many, children }) {
    const rail = useRef(null)
    const [edge, setEdge] = useState({ over: false, start: true, end: true })

    const look = useCallback(() => {
        const { scrollLeft, clientWidth, scrollWidth } = rail.current
        const next = { over: scrollWidth > clientWidth + 4, start: scrollLeft < 4, end: scrollLeft + clientWidth > scrollWidth - 4 }
        setEdge(now => now.over === next.over && now.start === next.start && now.end === next.end ? now : next)
    }, [])

    useEffect(() => {
        look()
        const watch = new ResizeObserver(look)
        watch.observe(rail.current)
        return () => watch.disconnect()
    }, [children.length])

    function slide(way) {
        const card = rail.current.firstElementChild
        const gap = parseFloat(getComputedStyle(rail.current).columnGap) || 0
        rail.current.scrollBy({ left: way * (card.offsetWidth + gap), behavior: isCalm() ? "auto" : "smooth" })
    }

    return (
        <>
            {header(edge.over && <div className="arr">
                <button type="button" aria-label="Earlier vans" disabled={edge.start} onClick={() => slide(-1)}><ArrowBack /></button>
                <button type="button" aria-label="More vans" disabled={edge.end} onClick={() => slide(1)}><Arrow /></button>
            </div>)}
            <div className={`vms ${many ? "many" : ""}`} ref={rail} onScroll={look}>{children}</div>
        </>
    )
}
