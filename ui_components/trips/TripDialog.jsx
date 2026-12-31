import React, { useEffect, useRef, useState } from "react"
import { Link } from "react-router-dom"
import { get_user_info } from "../../apis"
import { Arrow } from "../landing/icons"
import { dollars, shortRange } from "../van/dates"
import { Close } from "../van/icons"

// A trip's details, in the center of the screen. trip stays set while the
// dialog fades out, so the words don't disappear before it does.
export default function TripDialog({ trip, open, onClose, onCancel }) {
    const dialog = useRef(null)
    const host = useHost(trip?.van.hostId)

    useEffect(() => {
        if (open) dialog.current.showModal()
        else dialog.current.close()
    }, [open])

    return (
        <dialog
            className="tdialog"
            ref={dialog}
            aria-labelledby="trip-title"
            // this can arrive late, when the dialog is already open again
            onClose={() => { if (!dialog.current.open) onClose() }}
            onClick={(e) => { if (e.target === dialog.current) onClose() }}
        >
            {trip && <div className="inside">
                <button type="button" className="x" aria-label="Close" onClick={onClose}><Close /></button>
                <div className="pic">
                    <img key={trip.van._id} src={trip.van.imageUrl} alt="" onError={(e) => { e.currentTarget.style.visibility = "hidden" }} />
                </div>
                <div className="words">
                    <div>
                        <h2 className="title" id="trip-title">{trip.van.name}</h2>
                        <p>{shortRange(trip.first, trip.last)}</p>
                    </div>
                    <div>
                        <dl className="facts">
                            {host !== null && <div><dt>Host</dt><dd>{host}</dd></div>}
                            <div><dt>Price</dt><dd>{dollars(trip.van.price)}/day</dd></div>
                            {/* the price at booking is not stored, so this can differ from what was paid */}
                            <div><dt>Total at today’s price</dt><dd><strong>{dollars(trip.van.price * trip.days)}</strong></dd></div>
                        </dl>
                        <div className="actions">
                            <Link className="btn" to={`/vans/${trip.van._id}`}>{trip.when === "past" ? "Rent again" : "See the van"} <Arrow /></Link>
                            {trip.when === "coming" && <button type="button" className="link" aria-haspopup="dialog" onClick={onCancel}>Cancel trip</button>}
                        </div>
                    </div>
                </div>
            </div>}
        </dialog>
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
