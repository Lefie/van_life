import React, { useEffect, useState } from "react"
import { useNavigate, useOutletContext, useParams } from "react-router-dom"
import BackLink from "../../ui_components/host/BackLink"
import HostTripDialog from "../../ui_components/host/HostTripDialog"
import Note from "../../ui_components/host/Note"
import RemoveVanDialog from "../../ui_components/host/RemoveVanDialog"
import TripRows from "../../ui_components/host/TripRows"
import VanMissing from "../../ui_components/host/VanMissing"
import VanProfile from "../../ui_components/host/VanProfile"
import { listNames } from "../../ui_components/inbox/updateWords"
import { backIn, progress } from "../../ui_components/host/hostData"
import { isCalm } from "../../ui_components/landing/scroll"
import { startsIn } from "../../ui_components/trips/tripData"
import { dollars, shortRange } from "../../ui_components/van/dates"

// One of the host's vans: its card on the left, its trips on the right.
export default function VansDetailsHost() {
    const { id } = useParams()
    const { vans, trips, requests, base, note, hush, say, reload } = useOutletContext()
    const navigate = useNavigate()
    const [trip, setTrip] = useState(null)
    const [open, setOpen] = useState(false)
    const [asking, setAsking] = useState(false)
    useEffect(() => { window.scrollTo(0, 0) }, [id])

    const list = `${base}/vans`
    const van = vans.find(item => item._id === id)
    if (!van) return <VanMissing to={list} />

    const mine = trips.filter(item => item.van._id === id)
    const out = mine.find(item => item.when === "now")
    const next = mine.filter(item => item.when === "coming")
    const past = mine.filter(item => item.when === "past").reverse()
    const asked = requests.filter(item => item.vanId === id)
    const show = (chosen) => { setTrip(chosen); setOpen(true) }

    async function canceled(gone) {
        setOpen(false)
        say(`${gone.who}’s trip is canceled. We told ${gone.who} and refunded ${dollars(gone.total)}.`)
        await reload()
        window.scrollTo({ top: 0, behavior: isCalm() ? "auto" : "smooth" })
    }

    function removed(told) {
        setAsking(false)
        say(`${van.name} is no longer listed.${told.length ? ` We told ${listNames(told)}.` : ""}`, list)
        // the list lets its card fade before it reloads
        navigate(list, { state: { removed: id } })
    }

    return (
        <div className="fade sub">
            <BackLink to={list} />
            {note && <Note onClose={hush}>{note}</Note>}
            <div className="vd">
                <VanProfile van={van} editLink={`${list}/${id}/setting`} onRemove={() => setAsking(true)} />
                <div className="vi">
                    {out && <OutNow trip={out} onOpen={() => show(out)} />}
                    <section className="vs">
                        <h2 className="heading">Trips booked</h2>
                        {next.length > 0 && <TripRows trips={next} fact={item => startsIn(item.first)} onOpen={show} />}
                        {asked.length > 0 && <TripRows trips={asked} fact={() => "Request"} onOpen={() => navigate("/inbox")} />}
                        {next.length + asked.length === 0 && <p className="nil">None yet</p>}
                    </section>
                    <section className="vs">
                        <h2 className="heading">Trip history</h2>
                        {past.length > 0
                            ? <TripRows trips={past} fact={item => dollars(item.total)} factClass="amt" onOpen={show} />
                            : <p className="nil">None yet</p>}
                    </section>
                </div>
            </div>
            <HostTripDialog trip={trip} open={open} onClose={() => setOpen(false)} onCanceled={canceled} />
            <RemoveVanDialog van={van} out={out} trips={next} requests={asked} open={asking} onClose={() => setAsking(false)} onRemoved={removed} />
        </div>
    )
}

function OutNow({ trip, onOpen }) {
    const { day, left, share } = progress(trip)
    return (
        <section className="onroad">
            <h2 className="heading"><i />On the road now</h2>
            <button type="button" className="oncard" onClick={onOpen}>
                <span className="cnt"><span className="name">{trip.who}</span><span>{shortRange(trip.first, trip.last)}</span></span>
                <span className="bar" aria-hidden="true"><i style={{ width: `${share}%` }} /></span>
                <span className="cnt"><strong>Day {day} of {trip.days}</strong><span>{backIn(left)}</span></span>
            </button>
        </section>
    )
}
