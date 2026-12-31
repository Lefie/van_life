import React from "react"
import { Link } from "react-router-dom"
import { Arrow } from "../landing/icons"
import { shortDay, shortRange } from "../van/dates"
import { backIn, progress } from "./hostData"

const Photo = ({ van }) => (
    <span className="th">{van.imageUrl && <img src={van.imageUrl} alt="" onError={(e) => { e.currentTarget.style.visibility = "hidden" }} />}</span>
)
const Bar = ({ share }) => <span className="bar" aria-hidden="true"><i style={{ width: `${share}%` }} /></span>

// Vans that are out right now: one gets a wide panel, several get a card each.
export default function OnTheRoad({ trips, linkTo }) {
    if (trips.length === 0) return null

    if (trips.length > 1) {
        return (
            <>
                <h2 className="heading nexth first">On the road now</h2>
                <ul className="outs">
                    {trips.map(trip => {
                        const { day, left, share } = progress(trip)
                        return (
                            <li key={trip.id}>
                                <Link className="outc" to={linkTo(trip.van)}>
                                    <Photo van={trip.van} />
                                    <span className="ob">
                                        <span className="name">{trip.van.name}</span>
                                        <span className="ln2">With {trip.who}</span>
                                    </span>
                                    <span className="or">
                                        <Bar share={share} />
                                        <span className="cnt"><strong>Day {day} of {trip.days}</strong><span>{backIn(left)}</span></span>
                                    </span>
                                </Link>
                            </li>
                        )
                    })}
                </ul>
            </>
        )
    }

    const [trip] = trips
    const { day, left, share } = progress(trip)
    return (
        <section className="now" aria-label="On the road now">
            <div className="band lb">
                <Photo van={trip.van} />
                <div>
                    <p className="st"><i />On the road now</p>
                    <h2 className="heading">{trip.van.name}</h2>
                    <p>With {trip.who}, {shortRange(trip.first, trip.last)}</p>
                </div>
                <Link className="btn" to={linkTo(trip.van)}>See van <Arrow /></Link>
                <div className="run">
                    <Bar share={share} />
                    <div className="ends">
                        <span className="se">Left {shortDay(trip.first)}</span>
                        <strong>Day {day} of {trip.days}</strong>
                        <span>{backIn(left)}</span>
                    </div>
                </div>
            </div>
        </section>
    )
}
