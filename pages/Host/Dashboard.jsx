import React, { useState } from "react"
import { useOutletContext } from "react-router-dom"
import HostTripDialog from "../../ui_components/host/HostTripDialog"
import NoVans from "../../ui_components/host/NoVans"
import OnTheRoad from "../../ui_components/host/OnTheRoad"
import PhotoButton from "../../ui_components/host/PhotoButton"
import { isCalm } from "../../ui_components/landing/scroll"
import { startsIn } from "../../ui_components/trips/tripData"
import { dollars, shortRange } from "../../ui_components/van/dates"

// The Trips tab: vans that are out, then what is coming up.
export default function Dashboard() {
    const { vans, trips, base, say, reload } = useOutletContext()
    const [trip, setTrip] = useState(null)
    const [open, setOpen] = useState(false)
    const linkTo = (van) => `${base}/vans/${van._id}`

    async function canceled(gone) {
        setOpen(false)
        say(`${gone.who}’s trip is canceled. We told ${gone.who} and refunded ${dollars(gone.total)}.`)
        await reload()
        window.scrollTo({ top: 0, behavior: isCalm() ? "auto" : "smooth" })
    }

    const out = trips.filter(item => item.when === "now")
    const next = trips.filter(item => item.when === "coming")

    if (vans.length === 0 && out.length + next.length === 0) return <NoVans to={`${base}/vans/van/new`} />
    return (
        <>
            <OnTheRoad trips={out} linkTo={linkTo} />
            {next.length > 0 && <>
                <h2 className="heading nexth">Coming up</h2>
                <ul className="set">
                    {next.map(item => (
                        <li key={item.id}>
                            <PhotoButton
                                photo={item.van.imageUrl}
                                name={item.van.name}
                                fact={startsIn(item.first)}
                                detail={`${item.who}, ${shortRange(item.first, item.last)}`}
                                aria-haspopup="dialog"
                                onClick={() => { setTrip(item); setOpen(true) }}
                            />
                        </li>
                    ))}
                </ul>
            </>}
            {out.length + next.length === 0 && <p className="nexth">No trips booked yet</p>}
            <HostTripDialog trip={trip} open={open} onClose={() => setOpen(false)} vanLink={trip && linkTo(trip.van)} onCanceled={canceled} />
        </>
    )
}
