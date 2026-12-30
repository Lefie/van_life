import React, { Fragment, useRef } from "react"
import { clamp, isFlat, isPhone, setReveal, useScrollPaint } from "./scroll"

const WORDS = "Don’t squeeze in a sedan when you could relax in a van.".split(" ")
const FADING = 3 // how many words darken at the same time

// Who we are, in words only. The headline darkens word by word while scrolling,
// then the two points draw in.
export default function AboutUs() {
    const headline = useRef(null)
    const points = useRef(null)

    useScrollPaint(() => {
        const vh = window.innerHeight
        const flat = isFlat()
        const phone = isPhone()
        const box = headline.current.getBoundingClientRect()
        // where the middle of the headline is: 1 is the bottom of the screen, 0 the top
        const middle = (box.top + box.height / 2) / vh

        const read = flat ? 1 : clamp(phone ? (0.98 - middle) / 0.3 : (0.92 - middle) / 0.38)
        const words = [...headline.current.children]
        words.forEach((word, i) => {
            word.style.setProperty("--w", clamp((read * (words.length + FADING) - i) / FADING).toFixed(3))
        })

        const list = [...points.current.children]
        list.forEach((point, i) => {
            if (flat) setReveal(point, 1)
            else if (phone) setReveal(point, clamp((0.94 - point.getBoundingClientRect().top / vh) / 0.22))
            else setReveal(point, clamp((0.58 - i * 0.05 - middle) / 0.1))
        })
    })

    return (
        <section className="words">
            <h2 className="display" ref={headline}>
                {WORDS.map((word, i) => <Fragment key={i}>{i > 0 && " "}<span>{word}</span></Fragment>)}
            </h2>
            <div className="points" ref={points}>
                <div>
                    <h3 className="name">Recertified before each trip</h3>
                    <p>So your travel plans can go off without a hitch. (Hitch costs extra.)</p>
                </div>
                <div>
                    <h3 className="name">Run by van people</h3>
                    <p>Our team knows firsthand the magic of touring the world on four wheels.</p>
                </div>
            </div>
        </section>
    )
}
