import React, { useEffect, useRef, useState } from "react"

const OPTIONS = [
    { value: "low", label: "Low to high" },
    { value: "high", label: "High to low" },
]

export default function SortMenu({ value, onChange }) {
    const [open, setOpen] = useState(false)
    const root = useRef(null)
    const button = useRef(null)
    const items = useRef([])
    const byKeyboard = useRef(false)
    const chosen = OPTIONS.findIndex(o => o.value === value)

    useEffect(() => {
        if (!open) return
        if (byKeyboard.current) items.current[chosen].focus()
        const closeOutside = (e) => { if (!root.current.contains(e.target)) setOpen(false) }
        document.addEventListener("pointerdown", closeOutside)
        return () => document.removeEventListener("pointerdown", closeOutside)
    }, [open])

    function close() {
        setOpen(false)
        button.current.focus({ preventScroll: true })
    }

    function pick(option) {
        close()
        if (option.value !== value) onChange(option.value)
    }

    function onKeyDown(e) {
        const arrows = { ArrowDown: 1, ArrowUp: -1 }
        if (e.key === "Escape" && open) {
            close()
        } else if (arrows[e.key]) {
            e.preventDefault()
            if (!open) {
                byKeyboard.current = true
                setOpen(true)
                return
            }
            const now = items.current.indexOf(document.activeElement)
            const next = now < 0 ? chosen : (now + arrows[e.key] + OPTIONS.length) % OPTIONS.length
            items.current[next].focus()
        }
    }

    function onBlur(e) {
        if (e.relatedTarget && !root.current.contains(e.relatedTarget)) setOpen(false)
    }

    return (
        <div className={`sort ${open ? "open" : ""}`} ref={root} onKeyDown={onKeyDown} onBlur={onBlur}>
            <button
                type="button"
                className="sortbtn"
                ref={button}
                aria-haspopup="menu"
                aria-expanded={open}
                onClick={(e) => {
                    byKeyboard.current = e.detail === 0
                    setOpen(o => !o)
                }}
            >
                <span>Price</span>
                <strong>{OPTIONS[chosen].label}</strong>
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="m4 7 6 6 6-6" /></svg>
            </button>
            <div className="sortlist" role="menu" aria-label="Sort by price">
                {OPTIONS.map((option, i) => (
                    <button
                        key={option.value}
                        type="button"
                        role="menuitemradio"
                        aria-checked={option.value === value}
                        tabIndex={-1}
                        ref={el => { items.current[i] = el }}
                        onClick={() => pick(option)}
                    >
                        {option.label}
                        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="m4 10.5 4 4 8-9" /></svg>
                    </button>
                ))}
            </div>
        </div>
    )
}
