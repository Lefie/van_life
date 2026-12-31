import React, { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { cancel_rental, cancel_request, get_user_info } from "../../apis"
import Dialog from "../host/Dialog"
import { dayCount, dollars, shortRange } from "../van/dates"
import { Warning } from "../van/icons"
import { daysUntil } from "./tripData"

const PROBLEMS = {
    failed: "That didn’t work, so nothing is canceled. Please try again.",
    offline: "We lost the connection, so we can’t tell if this was canceled. Please try again.",
    started: "This trip has already started, so it can’t be canceled.",
    answered: "This request was already answered. Check your inbox.",
}
const hide = (e) => { e.currentTarget.style.visibility = "hidden" }

function stateOf(trip) {
    if (trip.when === "pending") return "Not booked yet"
    if (trip.when === "past") return "Finished"
    if (trip.when === "now") return "On the road now"
    const days = daysUntil(trip.first)
    return days === 1 ? "Starts tomorrow" : `Starts in ${days} days`
}

function totalWords(trip, host) {
    if (trip.when === "pending") return `You’ll pay if ${host || "the host"} says yes`
    return trip.paid ? "You paid" : "Total at today’s price"
}

// A traveler's trip or request, and the way to cancel it. trip stays set while the
// dialog fades out, so the words don't disappear before it does.
export default function TripDialog({ trip, open, onClose, onCanceled, onLoggedOut }) {
    const name = useHost(trip?.van?.hostId)
    const host = trip?.host ?? name
    const [sure, setSure] = useState(false)
    const [busy, setBusy] = useState(false)
    const [problem, setProblem] = useState(null)
    useEffect(() => {
        if (open) {
            setSure(false)
            setProblem(null)
        }
    }, [open])

    const pending = trip?.when === "pending"
    const word = pending ? "Cancel request" : "Cancel trip"

    async function cancel() {
        if (busy) return
        setBusy(true)
        setProblem(null)
        try {
            await (pending ? cancel_request : cancel_rental)(trip.id)
            onCanceled(trip)
        } catch (err) {
            // "not found" means an earlier try got through, so it is gone
            if (err?.status === 404) onCanceled(trip)
            else if (err?.status === 401) onLoggedOut()
            else if (err?.status === 409) setProblem(pending ? "answered" : "started")
            else setProblem(err?.status ? "failed" : "offline")
        } finally {
            setBusy(false)
        }
    }

    const title = !trip ? "" : sure ? (pending ? "Cancel this request?" : "Cancel this trip?") : pending ? "Your request" : "Your trip"
    return (
        <Dialog open={open} title={title} busy={busy} onClose={onClose}>
            {trip?.van && (sure
                ? <>
                    <div className="which">
                        <img src={trip.van.imageUrl} alt="" onError={hide} />
                        <div>
                            <p className="name">{trip.name}</p>
                            <p>{shortRange(trip.first, trip.last)}</p>
                        </div>
                    </div>
                    {!pending && trip.paid && <p>You’ll get {dollars(trip.total)} back.</p>}
                    {problem && <div className="msg no" role="alert"><Warning /><span>{PROBLEMS[problem]}</span></div>}
                    <div className="lites">
                        <button type="button" className="lite" disabled={busy} onClick={() => setSure(false)}>Go back</button>
                        {problem !== "started" && problem !== "answered" && <button type="button" className="lite no" disabled={busy} onClick={cancel}>{busy ? "Canceling…" : word}</button>}
                    </div>
                </>
                : <>
                    <div className="tph">
                        <img key={trip.van._id} src={trip.van.imageUrl} alt="" onError={hide} />
                        <div className="tpt">
                            <p className="name">{trip.name}</p>
                            <p>{stateOf(trip)}</p>
                        </div>
                    </div>
                    <dl className="facts">
                        <div><dt>Dates</dt><dd>{shortRange(trip.first, trip.last)}</dd></div>
                        <div><dt>Length</dt><dd>{dayCount(trip.days)}</dd></div>
                        {host !== null && <div><dt>Host</dt><dd>{host}</dd></div>}
                        <div><dt>Price</dt><dd>{dollars(trip.price)}/day</dd></div>
                        <div><dt>{totalWords(trip, host)}</dt><dd><strong>{dollars(trip.total)}</strong></dd></div>
                    </dl>
                    <div className="lites">
                        <Link className="lite" to={`/vans/${trip.van._id}`}>{trip.when === "past" ? "Rent again" : "See van"}</Link>
                        {(trip.when === "coming" || pending) && <button type="button" className="lite no" onClick={() => setSure(true)}>{word}</button>}
                    </div>
                </>)}
        </Dialog>
    )
}

// The host's name: empty while it loads, null when there is none to show.
function useHost(id) {
    const [names, setNames] = useState({})

    useEffect(() => {
        if (!id || names[id] !== undefined) return
        let current = true
        const keep = (name) => { if (current) setNames(known => ({ ...known, [id]: name })) }
        get_user_info(id).then(user => keep(user?.name ?? null)).catch(() => keep(null))
        return () => { current = false }
    }, [id])

    return id ? names[id] ?? (id in names ? null : "") : null
}
