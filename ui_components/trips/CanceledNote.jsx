import React, { useEffect, useRef } from "react"
import { Link } from "react-router-dom"
import { isCalm } from "../landing/scroll"
import { dollars } from "../van/dates"
import { Close, Tick } from "../van/icons"

// Says a trip or a request is canceled, until someone closes it.
export default function CanceledNote({ trip, onClose }) {
    const note = useRef(null)

    useEffect(() => {
        // after the dialogs have handed focus back
        const timer = setTimeout(() => {
            note.current?.focus({ preventScroll: true })
            note.current?.scrollIntoView({ block: "nearest", behavior: isCalm() ? "auto" : "smooth" })
        }, 80)
        return () => clearTimeout(timer)
    }, [trip])

    // folds away, so the cards below glide up
    async function close() {
        const { height, marginTop, marginBottom, paddingTop, paddingBottom } = getComputedStyle(note.current)
        if (!isCalm()) {
            await note.current.animate([
                { opacity: 1, height, marginTop, marginBottom, paddingTop, paddingBottom },
                { opacity: 0, height: "0px", marginTop: "0px", marginBottom: "0px", paddingTop: "0px", paddingBottom: "0px" },
            ], { duration: 550, easing: "cubic-bezier(.4,0,.2,1)", fill: "forwards" }).finished.catch(() => {})
        }
        document.querySelector(".triptabs [aria-current]")?.focus({ preventScroll: true })
        onClose()
    }

    return (
        <div className="canceled" role="status" tabIndex={-1} ref={note}>
            <p><Tick /><span>{trip.when === "pending"
                ? `Your request for ${trip.name} is canceled.`
                : `Your trip in ${trip.name} is canceled.${trip.paid ? ` You’ll get ${dollars(trip.total)} back.` : ""}`}</span></p>
            <Link className="link" to="/vans">Find another van</Link>
            <button type="button" aria-label="Close this message" onClick={close}><Close /></button>
        </div>
    )
}
