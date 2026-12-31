import React from "react"
import { Arrow } from "../landing/icons"
import { countDays, dayCount, shortDay, shortRange, today } from "../van/dates"

// The trip someone is on right now, above the tabs. One solid bar works for any length.
export default function CurrentTrip({ trip, onOpen }) {
    const { van, first, last, days } = trip
    const day = countDays(first, today())
    const left = days - day
    const leftWords = left <= 0 ? "Last day" : `${dayCount(left)} left`

    return (
        <section className="now" aria-label="Your trip right now">
            <div className="nowcard">
                {van && <span className="thumb"><img src={van.imageUrl} alt="" onError={(e) => { e.currentTarget.style.visibility = "hidden" }} /></span>}
                <div className="who">
                    <p className="live">On the road now</p>
                    <h2 className="heading">{van?.name ?? "Van no longer listed"}</h2>
                    <p>{shortRange(first, last)}</p>
                </div>
                {van && <button type="button" className="btn" aria-haspopup="dialog" onClick={() => onOpen(trip)}>Trip details <Arrow /></button>}
                <div className="progress">
                    <div className="bar" aria-hidden="true"><i style={{ width: `${100 * day / days}%` }} /></div>
                    <p>
                        <span className="end">{shortDay(first)}</span>
                        <span><strong>Day {day} of {days}</strong><span className="end">, {leftWords.toLowerCase()}</span></span>
                        <span className="end">{shortDay(last)}</span>
                        <span className="left" aria-hidden="true">{leftWords}</span>
                    </p>
                </div>
            </div>
        </section>
    )
}
