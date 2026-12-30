import React, { useRef, useState } from "react"
import { Link } from "react-router-dom"
import { clamp, isFlat, isPhone, isPinned, revealOnEnter, setReveal, useScrollPaint } from "./scroll"
import { typeName } from "./chooseVans"
import { Arrow } from "./icons"

const STEPS = [
    ["1. Pick a van", "What kind of trip are you taking?"],
    ["2. Choose your dates", "Set the first and last day of your trip."],
    ["3. Book it", "Find it any time under Upcoming."],
]

// Where things happen, measured in screen heights of scrolling. The section stays
// in place from about 0.5 to 1.4 (the 90vh in landing.css).
const NAMES = { begin: 0.12, gap: 0.08, length: 0.2 }  // the step names appear
const BAR = { begin: 0.35, end: 0.95 }                 // the three steps fill in
const DOORS = { begin: 0.86, gap: 0.1, length: 0.25 }  // the vans arrive as step 3 finishes
// where the section doesn't stay in place: short screens, and phones with the steps stacked
const BAR_SHORT = { begin: -0.3, end: 0 }
const BAR_PHONE = { begin: -0.2, end: 0.2 }
const READY = DOORS.begin + DOORS.gap * 2 + DOORS.length

function VanTypes({ status, groups, open, second, onOpen, onSecond, onRetry }) {
    if (status === "error") {
        return (
            <div className="p mist retry" role="alert">
                <h3 className="heading">We couldn’t load the vans.</h3>
                <button type="button" className="btn" onClick={onRetry}>Try again</button>
            </div>
        )
    }

    if (status === "loading") {
        return (
            <div className="drs" role="status" aria-label="Loading vans">
                {[0, 1, 2].map(i => (
                    <div data-r="door" className={`dr ${i === open ? "on" : ""}`} key={i}><div className="ph" /><div className="cp" /></div>
                ))}
            </div>
        )
    }

    if (!groups.length) {
        return <div className="p mist retry"><h3 className="heading">No vans to show right now.</h3></div>
    }

    return (
        <div className="drs">
            {groups.map((group, i) => {
                const isOpen = i === open
                const openThis = () => { if (!isOpen) onOpen(i) }
                return (
                    <div
                        data-r="door"
                        className={`dr ${isOpen ? "on" : ""}`}
                        key={group.type}
                        onMouseEnter={openThis}
                    >
                        <button type="button" className="ph" aria-expanded={isOpen} aria-label={`${typeName(group.type)} vans`} onClick={openThis} onFocus={openThis}>
                            {group.vans.map((v, n) => (
                                <img key={v._id} src={v.imageUrl} alt="" style={{ opacity: n === 0 || (isOpen && second) ? 1 : 0 }} />
                            ))}
                        </button>
                        <div className="cp">
                            <div className="bar">
                                <div>
                                    <h3 className="heading">{typeName(group.type)}</h3>
                                    <p className="sub">From ${group.min} a day</p>
                                </div>
                                {isOpen && <Link className="link" to={`/vans?type=${group.type}`}>All {group.type}</Link>}
                            </div>
                            {isOpen && (
                                <div className="vs">
                                    {group.vans.map((v, n) => (
                                        <Link key={v._id} to={`/vans/${v._id}`} onMouseEnter={() => onSecond(n === 1)} onFocus={() => onSecond(n === 1)}>
                                            <span>{v.name}</span>
                                            <span className="pr"><span>${v.price}</span><Arrow /></span>
                                        </Link>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                )
            })}
        </div>
    )
}

// Three steps that fill in like a progress bar, above the three types of van.
export default function ThreeSteps({ status, groups, onRetry }) {
    const [step, setStep] = useState(0)
    const [door, setDoor] = useState(1)
    const [second, setSecond] = useState(false) // show the open type's second van
    const section = useRef(null)

    const open = Math.min(door, Math.max(0, (groups.length || 3) - 1))

    // screens scrolled since the section came into view
    const scrolledIn = () => 0.62 - section.current.getBoundingClientRect().top / window.innerHeight

    useScrollPaint(() => {
        const box = section.current
        const pinned = isPinned()
        const at = scrolledIn()

        const seen = { name: 0, door: 0 }
        box.querySelectorAll("[data-r]").forEach(el => {
            const kind = el.dataset.r
            const { begin, gap, length } = kind === "name" ? NAMES : DOORS
            if (pinned) setReveal(el, clamp((at - begin - seen[kind]++ * gap) / length))
            else revealOnEnter(el)
        })

        const bar = pinned ? BAR : isPhone() ? BAR_PHONE : BAR_SHORT
        const progress = isFlat() ? STEPS.length : clamp((at - bar.begin) / (bar.end - bar.begin)) * STEPS.length
        STEPS.forEach((_, i) => box.style.setProperty(`--p${i + 1}`, clamp(progress - i).toFixed(4)))
        setStep(Math.min(STEPS.length - 1, Math.floor(progress)))
    })

    function openDoor(i) {
        setDoor(i)
        setSecond(false)
    }

    // keyboard: finish the reveal so nothing focused is hidden
    function settle(e) {
        if (isPinned() && e.target.matches(":focus-visible") && scrolledIn() < READY) {
            window.scrollBy(0, (READY + 0.02 - scrolledIn()) * window.innerHeight)
        }
    }

    return (
        <section className="hold2" ref={section} onFocus={settle}>
            <div className="trip">
                <div className="p mist how">
                    <h2 className="title">Three steps, then you’re off.</h2>
                    <ol className="st">
                        {STEPS.map(([name, text], i) => (
                            <li data-r="name" key={name} className={i <= step ? "on" : ""}>
                                <span className="name">{name}</span>
                                <p>{text}</p>
                            </li>
                        ))}
                    </ol>
                </div>

                <VanTypes
                    status={status}
                    groups={groups}
                    open={open}
                    second={second}
                    onOpen={openDoor}
                    onSecond={setSecond}
                    onRetry={onRetry}
                />
            </div>
        </section>
    )
}
