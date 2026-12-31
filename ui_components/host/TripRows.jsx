import React from "react"
import { shortRange } from "../van/dates"

// A plain list of trips. fact is what stands on the right of each one.
export default function TripRows({ trips, fact, factClass, onOpen }) {
    return (
        <ul>
            {trips.map(trip => (
                <li key={trip.id}>
                    <button type="button" className="tr2" onClick={() => onOpen(trip)}>
                        <span className="two">
                            <span className="name">{trip.who}</span>
                            <span className="ln">{shortRange(trip.first, trip.last)}</span>
                        </span>
                        <span className="end"><span className={factClass}>{fact(trip)}</span></span>
                    </button>
                </li>
            ))}
        </ul>
    )
}
