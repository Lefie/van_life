import React from "react"

// Why the host is calling something off. reasons: [[key, label], ...]
export default function Reasons({ question, reasons, value, missing, disabled, onChange }) {
    return (
        <fieldset className="why" disabled={disabled}>
            <legend>{question}</legend>
            {reasons.map(([key, label]) => (
                <label key={key}>
                    <input type="radio" name="reason" value={key} checked={value === key} onChange={() => onChange(key)} />
                    <span>{label}</span>
                </label>
            ))}
            {missing && <small role="alert">Choose a reason.</small>}
        </fieldset>
    )
}
