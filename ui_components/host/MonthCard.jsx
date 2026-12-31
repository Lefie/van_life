import React from "react"
import { dollars, shortDay, shortRange, today } from "../van/dates"

const noYear = (text) => text.replace(/, \d{4}/g, "")

// One van's month: every day of it, with its trips drawn over the days they take.
export default function MonthCard({ van, trips, month, earned, onOpen }) {
    const year = month.getFullYear()
    const size = new Date(year, month.getMonth() + 1, 0).getDate()
    const lead = month.getDay()
    const now = today().getTime()

    const days = Array.from({ length: size }, (_, i) => {
        const day = new Date(year, month.getMonth(), i + 1)
        const trip = trips.find(item => item.first <= day && day <= item.last)
        const column = (lead + i) % 7
        const names = []
        if (day.getTime() === now) names.push("tday")
        if (trip) {
            names.push(trip.when === "past" ? "fin" : "plan")
            // rounded where a trip, a week or the month begins and ends
            if (day.getTime() === trip.first.getTime() || column === 0 || i === 0) names.push("b0")
            if (day.getTime() === trip.last.getTime() || column === 6 || i === size - 1) names.push("b1")
        }
        return <span key={i} className={names.join(" ")} style={{ gridColumnStart: column + 1 }}><b>{i + 1}</b></span>
    })

    return (
        <article className="vm">
            <div className="vh">
                <span className="th"><img src={van.imageUrl} alt="" onError={(e) => { e.currentTarget.style.visibility = "hidden" }} /></span>
                <h3 className="name">{van.name}</h3>
                <p className="amt">{dollars(earned)}</p>
            </div>
            <div className="fade" key={month.getTime()}>
                <div className="wk" aria-hidden="true">{["S", "M", "T", "W", "T", "F", "S"].map((letter, i) => <span key={i}>{letter}</span>)}</div>
                <div className="md" aria-hidden="true">{days}</div>
                {trips.map(trip => (
                    <button type="button" className="vt" key={trip.id} onClick={() => onOpen(trip)}>
                        <span className={trip.when === "past" ? "f1" : "p1"}>{trip.who}</span>
                        <span>{trip.days === 1 ? shortDay(trip.first) : noYear(shortRange(trip.first, trip.last))}</span>
                    </button>
                ))}
            </div>
        </article>
    )
}
