import React, { useEffect, useRef } from "react"
import { isCalm } from "../landing/scroll"
import { Close, Tick } from "../van/icons"

// Says that something worked, until someone closes it.
export default function Note({ children, onClose }) {
    const note = useRef(null)

    useEffect(() => {
        // after a dialog has handed focus back
        const timer = setTimeout(() => note.current?.focus({ preventScroll: true }), 80)
        return () => clearTimeout(timer)
    }, [children])

    // folds away, so what is below glides up
    async function close() {
        const { height, marginTop, marginBottom, paddingTop, paddingBottom } = getComputedStyle(note.current)
        if (!isCalm()) {
            await note.current.animate([
                { opacity: 1, height, minHeight: 0, marginTop, marginBottom, paddingTop, paddingBottom },
                { opacity: 0, height: "0px", minHeight: 0, marginTop: "0px", marginBottom: "0px", paddingTop: "0px", paddingBottom: "0px" },
            ], { duration: 550, easing: "cubic-bezier(.4,0,.2,1)", fill: "forwards" }).finished.catch(() => {})
        }
        document.querySelector("main h1, .tabs2 [aria-current]")?.focus({ preventScroll: true })
        onClose()
    }

    return (
        <div className="gone" role="status" tabIndex={-1} ref={note}>
            <p><Tick /><span>{children}</span></p>
            <button type="button" className="shutx" aria-label="Close this message" onClick={close}><Close /></button>
        </div>
    )
}
