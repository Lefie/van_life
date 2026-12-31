import React, { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { host_cancel_rental } from "../../apis"
import { CANCEL_REASONS } from "../inbox/updateWords"
import { daysUntil } from "../trips/tripData"
import { dayCount, dollars, shortRange } from "../van/dates"
import { Warning } from "../van/icons"
import Dialog from "./Dialog"
import Reasons from "./Reasons"

const PROBLEMS = {
    started: "This trip has already started, so it can’t be canceled.",
    failed: "That didn’t work, so nothing is canceled. Please try again.",
}
const hide = (e) => { e.currentTarget.style.visibility = "hidden" }

function stateOf(trip) {
    if (trip.when === "past") return "Finished"
    if (trip.when === "now") return "On the road now"
    const days = daysUntil(trip.first)
    return days === 1 ? "Starts tomorrow" : `Starts in ${days} days`
}

// One trip, as its host sees it, and the way to cancel one that hasn't started.
// trip stays set while the dialog fades out. vanLink is left out on the van's own page.
export default function HostTripDialog({ trip, open, onClose, vanLink, onCanceled }) {
    const [sure, setSure] = useState(false)
    const [reason, setReason] = useState(null)
    const [missing, setMissing] = useState(false)
    const [busy, setBusy] = useState(false)
    const [problem, setProblem] = useState(null)
    useEffect(() => {
        if (!open) return
        setSure(false)
        setReason(null)
        setMissing(false)
        setProblem(null)
    }, [open])

    async function cancel() {
        if (busy) return
        if (!reason) return setMissing(true)
        setBusy(true)
        setProblem(null)
        try {
            await host_cancel_rental(trip.id, reason)
            onCanceled(trip)
        } catch (err) {
            // "not found" means the trip is already gone
            if (err?.status === 404) onCanceled(trip)
            else setProblem(err?.status === 409 ? "started" : "failed")
        } finally {
            setBusy(false)
        }
    }

    const canCancel = trip?.when === "coming" && onCanceled
    const title = !trip ? "" : sure ? "Cancel this reservation?" : `${trip.who}’s trip`
    return (
        <Dialog open={open} title={title} busy={busy} onClose={onClose}>
            {trip && (sure
                ? <>
                    <div className="which">
                        <img src={trip.van.imageUrl} alt="" onError={hide} />
                        <div>
                            <p className="name">{trip.van.name}</p>
                            <p>{trip.who}, {shortRange(trip.first, trip.last)}</p>
                        </div>
                    </div>
                    <p>{trip.who} gets {dollars(trip.total)} back.</p>
                    <Reasons question="Why are you canceling?" reasons={CANCEL_REASONS} value={reason} missing={missing} disabled={busy} onChange={key => { setReason(key); setMissing(false) }} />
                    {problem && <div className="msg no" role="alert"><Warning /><span>{PROBLEMS[problem]}</span></div>}
                    <div className="lites">
                        <button type="button" className="lite" disabled={busy} onClick={() => setSure(false)}>Go back</button>
                        {problem !== "started" && <button type="button" className="lite no" disabled={busy} onClick={cancel}>{busy ? "Canceling…" : "Cancel reservation"}</button>}
                    </div>
                </>
                : <>
                    <div className="tph">
                        {trip.van.imageUrl && <img key={trip.van._id} src={trip.van.imageUrl} alt="" onError={hide} />}
                        <div className="tpt">
                            <p className="name">{trip.van.name}</p>
                            <p>{stateOf(trip)}</p>
                        </div>
                    </div>
                    <dl className="facts">
                        <div><dt>Dates</dt><dd>{shortRange(trip.first, trip.last)}</dd></div>
                        <div><dt>Length</dt><dd>{dayCount(trip.days)}</dd></div>
                        <div><dt>Price</dt><dd>{dollars(trip.price)}/day</dd></div>
                        <div><dt>{trip.when === "past" ? "You earned" : "You’ll earn"}</dt><dd><strong>{dollars(trip.total)}</strong></dd></div>
                    </dl>
                    {((vanLink && !trip.van.gone) || canCancel) && <div className="lites">
                        {vanLink && !trip.van.gone && <Link className="lite" to={vanLink}>See van</Link>}
                        {canCancel && <button type="button" className="lite no" onClick={() => setSure(true)}>Cancel reservation</button>}
                    </div>}
                </>)}
        </Dialog>
    )
}
