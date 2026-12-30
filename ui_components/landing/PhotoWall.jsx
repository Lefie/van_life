import React, { useEffect, useRef, useState } from "react"
import { isCalm, isPhone } from "./scroll"
import { typeName } from "./chooseVans"
import { Pause, Play, Plus } from "./icons"
import surfboard from "../../assets/landing/surfboard-van.jpg"
import cream from "../../assets/landing/cream-van.jpg"
import red from "../../assets/landing/red-van.jpg"
import rooftop from "../../assets/landing/rooftop-tent-van.jpg"
import blue from "../../assets/landing/blue-van.jpg"

const HEIGHTS = [[330, 250, 300, 380, 270], [400, 300, 280, 330, 300]]
const COPIES = [0, 1, 2] // repeated so the loop never shows a gap
const OWN_PHOTOS = [surfboard, cream, red, rooftop, blue]

// Two lanes of photos that drift, follow the scroll and can be dragged.
export default function PhotoWall({ status, vans, picked, onPick }) {
    const [stopped, setStopped] = useState(isCalm)
    const belts = [useRef(null), useRef(null)]
    const move = useRef({ pos: [0, 0], speed: 1, scroll: 0, drag: null, dragged: false, hover: false, aim: null }).current

    // live vans when we have enough of them, otherwise our own photos
    const live = status === "ready" && vans.length >= 4
    const lanes = [0, 1].map(lane => {
        if (live) return vans.filter((_, i) => i % 2 === lane)
        if (status === "loading") return [null, null, null, null]
        return lane ? [...OWN_PHOTOS].reverse() : OWN_PHOTOS
    })

    function place(lane) {
        const belt = belts[lane].current
        const first = belt?.children[0]
        const repeat = belt?.children[lanes[lane].length]
        if (!repeat) return
        const across = isPhone()
        const length = across ? repeat.offsetLeft - first.offsetLeft : repeat.offsetTop - first.offsetTop
        if (length <= 0) return
        const at = ((move.pos[lane] % length) + length) % length
        move.pos[lane] = at
        belt.style.transform = across ? `translate3d(${-at}px,0,0)` : `translate3d(0,${-at}px,0)`
    }

    const frame = useRef(null)
    frame.current = (seconds) => {
        const calm = isCalm()
        const scrolled = window.scrollY - move.scroll
        move.scroll = window.scrollY
        const wall = belts[0].current?.closest(".wall")
        if (wall && wall.getBoundingClientRect().bottom > 0) {
            const resting = stopped || move.hover || picked || move.drag
            move.speed += ((resting ? 0 : 1) - move.speed) * Math.min(1, seconds * 5)
            belts.forEach((_, lane) => {
                const direction = lane ? -1 : 1
                move.pos[lane] += calm ? 0 : direction * move.speed * 26 * seconds + scrolled * 0.12
                place(lane)
            })
        }
        // glide a picked photo to the middle of its lane
        if (move.aim) {
            const step = calm ? move.aim.left : move.aim.left * Math.min(1, seconds * 7)
            move.aim.left -= step
            move.pos[move.aim.lane] += step
            place(move.aim.lane)
            if (Math.abs(move.aim.left) < 0.5) move.aim = null
        }
    }

    useEffect(() => {
        let id, last
        move.scroll = window.scrollY
        const tick = (now) => {
            frame.current(Math.min(50, now - (last ?? now)) / 1000)
            last = now
            id = requestAnimationFrame(tick)
        }
        id = requestAnimationFrame(tick)
        return () => cancelAnimationFrame(id)
    }, [])

    function pick(e, lane, van) {
        if (move.dragged) {
            move.dragged = false
            return
        }
        const tile = e.currentTarget.getBoundingClientRect()
        const box = e.currentTarget.closest(".lane").getBoundingClientRect()
        const left = isPhone()
            ? tile.left + tile.width / 2 - box.left - box.width / 2
            : tile.top + tile.height / 2 - box.top - box.height / 2
        move.aim = { lane, left }
        onPick(picked?._id === van._id ? null : van)
    }

    // keyboard: bring the focused photo into view
    function showFocused(e, lane) {
        const tile = e.currentTarget
        if (!tile.matches(":focus-visible")) return
        const first = belts[lane].current.children[0]
        tile.closest(".lane").scrollTo(0, 0)
        move.pos[lane] = isPhone() ? tile.offsetLeft - first.offsetLeft : tile.offsetTop - first.offsetTop
        place(lane)
    }

    function startDrag(e) {
        move.dragged = false
        const across = isPhone()
        const lane = e.target.closest(".lane")
        if (!lane || (!across && e.pointerType === "touch")) return
        move.drag = { lane: Number(lane.dataset.lane), at: across ? e.clientX : e.clientY, total: 0 }
    }

    function drag(e) {
        const held = move.drag
        if (!held) return
        if (e.pointerType === "mouse" && !e.buttons) {
            move.drag = null
            return
        }
        const at = isPhone() ? e.clientX : e.clientY
        const by = at - held.at
        held.at = at
        held.total += Math.abs(by)
        if (held.total > 6) move.dragged = true
        move.pos[held.lane] -= by
        place(held.lane)
    }

    const endDrag = () => { move.drag = null }

    return (
        <div
            className={`wall ${picked ? "sel" : ""}`}
            onPointerDown={startDrag}
            onPointerMove={drag}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            onMouseEnter={() => { move.hover = window.matchMedia("(hover: hover)").matches }}
            onMouseLeave={() => { move.hover = false }}
        >
            {lanes.map((items, lane) => (
                <div className="lane" data-lane={lane} key={lane}>
                    <div className="belt" ref={belts[lane]}>
                        {COPIES.flatMap(copy => items.map((item, i) => {
                            const key = `${copy}-${i}`
                            const style = { height: HEIGHTS[lane][i % 5] }
                            if (!live) {
                                return (
                                    <div className="tile" key={key} style={style}>
                                        {item && <img src={item} alt="" draggable="false" />}
                                    </div>
                                )
                            }
                            return (
                                <button
                                    type="button"
                                    key={key}
                                    className={`tile ${picked?._id === item._id ? "on" : ""}`}
                                    style={style}
                                    tabIndex={copy ? -1 : 0}
                                    aria-hidden={copy > 0}
                                    aria-pressed={picked?._id === item._id}
                                    aria-label={`${item.name}, ${typeName(item.type)}, $${item.price} a day`}
                                    onClick={(e) => pick(e, lane, item)}
                                    onFocus={(e) => showFocused(e, lane)}
                                >
                                    <img src={item.imageUrl} alt="" draggable="false" />
                                    <span className="plus"><Plus /></span>
                                </button>
                            )
                        }))}
                    </div>
                </div>
            ))}
            <button
                type="button"
                className="rd hold"
                aria-label={stopped ? "Play the moving photos" : "Pause the moving photos"}
                onClick={() => { if (!isCalm()) setStopped(!stopped) }}
            >
                {stopped ? <Play /> : <Pause />}
            </button>
        </div>
    )
}
