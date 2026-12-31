import React, { useEffect, useRef, useState } from "react"
import { cancel_rental } from "../../apis"
import { shortRange } from "../van/dates"
import { Warning } from "../van/icons"

const PROBLEMS = {
    refused: "That didn’t work, so your trip is still booked. Please try again.",
    offline: "We lost the connection, so we can’t tell if this was canceled. Please try again.",
    started: "This trip has already started, so it can’t be canceled.",
}

// Asks once more before a trip is canceled. Opens on top of the trip's details.
export default function CancelDialog({ trip, open, onKeep, onCanceled, onLoggedOut }) {
    const dialog = useRef(null)
    const title = useRef(null)
    const [busy, setBusy] = useState(false)
    const [problem, setProblem] = useState(null)

    useEffect(() => {
        if (open) {
            setProblem(null)
            dialog.current.showModal()
            title.current?.focus({ preventScroll: true })
        } else dialog.current.close()
    }, [open])

    async function cancel() {
        if (busy) return
        setBusy(true)
        setProblem(null)
        try {
            const res = await cancel_rental(trip.id)
            // "not found" means an earlier try got through, so the trip is gone
            if (res?.success === "true" || res?.status === 404) onCanceled(trip)
            else if (res?.status === 401) onLoggedOut()
            else setProblem(res?.status === 409 ? "started" : "refused")
        } catch {
            setProblem("offline")
        } finally {
            setBusy(false)
        }
    }

    return (
        <dialog
            className="tdialog ask"
            ref={dialog}
            aria-labelledby="cancel-title"
            // this can arrive late, when the dialog is already open again
            onClose={() => { if (!dialog.current.open) onKeep() }}
            onCancel={(e) => { if (busy) e.preventDefault() }}
            onClick={(e) => { if (e.target === dialog.current && !busy) onKeep() }}
        >
            {trip?.van && <div className="question">
                <h2 className="heading" id="cancel-title" tabIndex={-1} ref={title}>Cancel this trip?</h2>
                <div className="which">
                    <img src={trip.van.imageUrl} alt="" onError={(e) => { e.currentTarget.style.visibility = "hidden" }} />
                    <div>
                        <p className="name">{trip.van.name}</p>
                        <p>{shortRange(trip.first, trip.last)}</p>
                    </div>
                </div>
                <p>Other travelers will be able to book these dates. You can’t undo this.</p>
                {problem && <div className="msg no" role="alert"><Warning /><span>{PROBLEMS[problem]}</span></div>}
                <div className="pair">
                    <button type="button" className="btn" disabled={busy} onClick={onKeep}>Keep my trip</button>
                    {problem !== "started" && <button type="button" className="btn danger" disabled={busy} onClick={cancel}>
                        {busy ? "Canceling…" : problem ? "Try again" : "Cancel trip"}
                    </button>}
                </div>
            </div>}
        </dialog>
    )
}
