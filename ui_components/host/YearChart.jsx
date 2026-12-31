import React from "react"
import { dollars } from "../van/dates"

const TALLEST = 82

// Twelve bars, one a month. Pressing one picks that month, pressing it again lets go.
export default function YearChart({ months, picked, onPick }) {
    const top = Math.max(...months.map(month => month.sum))
    return (
        <div className={`chart ${picked === null ? "" : "some"}`}>
            {months.map(({ key, date, sum }) => {
                const name = date.toLocaleDateString("en-US", { month: "short" })
                const full = date.toLocaleDateString("en-US", { month: "long", year: "numeric" })
                return (
                    <button key={key} type="button" aria-pressed={picked === key} aria-label={`${full}, ${dollars(sum)}`} onClick={() => onPick(picked === key ? null : key)}>
                        <b>{dollars(sum)}</b>
                        <i className={sum ? "" : "no"} style={{ height: sum ? `${Math.round(TALLEST * sum / top)}%` : "4px" }} />
                        <span className="mo"><span className="l">{name}</span><span className="s">{name[0]}</span></span>
                    </button>
                )
            })}
        </div>
    )
}
