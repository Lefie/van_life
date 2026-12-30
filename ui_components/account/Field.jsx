import React, { useState } from "react"
import Reveal from "./Reveal"

// A labelled field with its own error underneath. Passwords get a Show button.
export default function Field({ name, label, type = "text", autoComplete, error, onEdit }) {
    const [shown, setShown] = useState(false)
    const isPassword = type === "password"

    const input = (
        <input
            className="in"
            id={name}
            name={name}
            type={isPassword && shown ? "text" : type}
            autoComplete={autoComplete}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${name}-error` : undefined}
            onInput={() => onEdit(name)}
        />
    )

    return (
        <div className={`field ${error ? "bad" : ""}`}>
            <span><label htmlFor={name}>{label}</label></span>
            {isPassword
                ? <span className="pw">
                    {input}
                    <button type="button" className="show" aria-label={shown ? "Hide password" : "Show password"} onClick={() => setShown(s => !s)}>
                        <span className="fresh" key={shown}>{shown ? "Hide" : "Show"}</span>
                    </button>
                </span>
                : input}
            <Reveal>{error && <small id={`${name}-error`} role="alert">{error}</small>}</Reveal>
        </div>
    )
}
