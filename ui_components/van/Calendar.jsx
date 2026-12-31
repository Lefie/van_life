import React, { useState } from "react"
import { fullDay, isTaken, monthName, today } from "./dates"
import { Next, Previous } from "./icons"

const WEEK = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"]
const monthOf = (date) => new Date(date.getFullYear(), date.getMonth(), 1)
const daysIn = (month) => new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()

// Trips start tomorrow at the earliest. With under a week left in the month, open on the next one.
function firstMonth(now) {
    const month = monthOf(now)
    return daysIn(month) - now.getDate() < 7 ? new Date(month.getFullYear(), month.getMonth() + 1, 1) : month
}

// first and last are the chosen days. The first click picks a first day, the next one a last day.
// booked lists the trips that already have this van.
export default function Calendar({ first, last, booked, onChange }) {
    const now = today()
    const [month, setMonth] = useState(() => first ? monthOf(first) : firstMonth(now))

    const move = (by) => setMonth(m => new Date(m.getFullYear(), m.getMonth() + by, 1))

    function pick(day) {
        // a trip can't run through days someone else has, so that click starts a new one
        if (!first || last || day < first || isTaken(booked, first, day)) onChange(day, null)
        else onChange(first, day)
    }

    return (
        <>
            <div className="month">
                <button type="button" aria-label="Previous month" disabled={month <= monthOf(now)} onClick={() => move(-1)}><Previous /></button>
                <span aria-live="polite">{monthName(month)}</span>
                <button type="button" aria-label="Next month" onClick={() => move(1)}><Next /></button>
            </div>
            <div className="cal">
                {WEEK.map(day => <span key={day} aria-hidden="true">{day}</span>)}
                {Array.from({ length: daysIn(month) }, (_, i) => {
                    const day = new Date(month.getFullYear(), month.getMonth(), i + 1)
                    const isEnd = +day === +first || +day === +last
                    const taken = isTaken(booked, day)
                    const isBetween = first && last && day > first && day < last
                    return (
                        <button
                            key={+day}
                            type="button"
                            className={`day ${isEnd ? "end" : isBetween ? "mid" : ""}`}
                            style={i === 0 ? { gridColumnStart: day.getDay() + 1 } : undefined}
                            disabled={day <= now || taken}
                            aria-label={fullDay(day) + (taken && day > now ? ", already booked" : "")}
                            aria-pressed={Boolean(isEnd || isBetween)}
                            onClick={() => pick(day)}
                        >
                            {i + 1}
                        </button>
                    )
                })}
            </div>
        </>
    )
}
