import React, { useRef } from "react"

// Opens and closes gently as its content comes and goes. While closing, it still
// shows what was there last.
export default function Reveal({ children }) {
    const last = useRef(null)
    if (children) last.current = children

    return (
        <div className={`reveal ${children ? "open" : ""}`}>
            <div>{children || last.current}</div>
        </div>
    )
}
