import React, { useEffect, useState } from "react"
import { deleteVanByHost } from "../../apis"
import { REMOVE_REASONS } from "../inbox/updateWords"
import { dollars, shortDay, shortRange } from "../van/dates"
import { Warning } from "../van/icons"
import Dialog from "./Dialog"
import Reasons from "./Reasons"

const PROBLEMS = {
    onTrip: "Someone is using this van right now, so it can’t be removed yet.",
    changed: "Someone just booked or asked for this van. Choose a reason, then try again.",
    failed: "That didn’t work, so your van is still listed. Please try again.",
}

// Asks before a van is taken off the list. Shows whose trips and requests that
// cancels, and wants a reason for them. A van that is out can't be removed.
export default function RemoveVanDialog({ van, out, trips, requests, open, onClose, onRemoved }) {
    const [reason, setReason] = useState(null)
    const [missing, setMissing] = useState(false)
    const [busy, setBusy] = useState(false)
    const [problem, setProblem] = useState(null)
    useEffect(() => {
        if (!open) return
        setReason(null)
        setMissing(false)
        setProblem(null)
    }, [open])

    const affected = [
        ...trips.map(trip => ({ ...trip, what: `${dollars(trip.total)} refund` })),
        ...requests.map(asked => ({ ...asked, what: "Request" })),
    ]
    const needsReason = affected.length > 0 || problem === "changed"

    async function remove() {
        if (busy) return
        if (needsReason && !reason) return setMissing(true)
        setBusy(true)
        setProblem(null)
        try {
            const { told } = await deleteVanByHost(van._id, reason)
            onRemoved(told ?? [])
        } catch (err) {
            // "not found" means an earlier try got through
            if (err?.status === 404) onRemoved([])
            else setProblem(err?.status === 409 ? "onTrip" : err?.status === 400 ? "changed" : "failed")
        } finally {
            setBusy(false)
        }
    }

    return (
        <Dialog open={open} title={out ? "This van is on a trip" : "Remove this van?"} busy={busy} onClose={onClose}>
            <div className="which">
                <img src={van.imageUrl} alt="" onError={(e) => { e.currentTarget.style.visibility = "hidden" }} />
                <div>
                    <p className="name">{van.name}</p>
                    <p>{dollars(Number(van.price))}/day</p>
                </div>
            </div>
            {out
                ? <p>{out.who} has it until {shortDay(out.last)}.</p>
                : <>
                    {affected.length > 0
                        ? <div>
                            <p>This cancels:</p>
                            <ul className="hit">
                                {affected.map(item => <li key={item.id}><span><strong>{item.who}</strong>, {shortRange(item.first, item.last)}</span><span>{item.what}</span></li>)}
                            </ul>
                        </div>
                        : <p>You can’t undo this.</p>}
                    {needsReason && <Reasons question="Why are you removing it?" reasons={REMOVE_REASONS} value={reason} missing={missing} disabled={busy} onChange={key => { setReason(key); setMissing(false) }} />}
                    {problem && <div className="msg no" role="alert"><Warning /><span>{PROBLEMS[problem]}</span></div>}
                    <div className="lites">
                        <button type="button" className="lite" disabled={busy} onClick={onClose}>Keep my van</button>
                        <button type="button" className="lite no" disabled={busy} onClick={remove}>{busy ? "Removing…" : "Remove van"}</button>
                    </div>
                </>}
        </Dialog>
    )
}
