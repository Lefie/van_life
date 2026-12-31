import React, { useEffect, useRef } from "react"
import { Close } from "../van/icons"

// A pop-up in the center of the screen, with its title and an X on top.
// busy keeps it open while something is being saved.
export default function Dialog({ open, title, busy = false, onClose, children }) {
    const dialog = useRef(null)
    const heading = useRef(null)

    useEffect(() => {
        if (open) dialog.current.showModal()
        else dialog.current.close()
    }, [open])

    // a new title is a new question, so start there
    useEffect(() => {
        if (open) heading.current?.focus({ preventScroll: true })
    }, [open, title])

    return (
        <dialog
            className="dlg ask"
            ref={dialog}
            aria-label={title}
            // this can arrive late, when the dialog is already open again
            onClose={() => { if (!dialog.current.open) onClose() }}
            onCancel={(e) => { if (busy) e.preventDefault() }}
            onClick={(e) => { if (e.target === dialog.current && !busy) onClose() }}
        >
            <div className="in3">
                <div className="th3">
                    <h2 className="heading" tabIndex={-1} ref={heading}>{title}</h2>
                    <button type="button" className="xx" aria-label="Close" disabled={busy} onClick={onClose}><Close /></button>
                </div>
                {children}
            </div>
        </dialog>
    )
}
