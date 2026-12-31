import React from "react"
import { Arrow } from "../landing/icons"
import { ArrowBack } from "../van/icons"

// as far back as the chart goes, and a year ahead
const FIRST = -11
const LAST = 12

export default function MonthPicker({ name, ahead, onChange }) {
    return (
        <div className="mpick">
            <button type="button" aria-label="Previous month" disabled={ahead <= FIRST} onClick={() => onChange(ahead - 1)}><ArrowBack /></button>
            <h2 className="lab" aria-live="polite">{name}</h2>
            <button type="button" aria-label="Next month" disabled={ahead >= LAST} onClick={() => onChange(ahead + 1)}><Arrow /></button>
        </div>
    )
}
