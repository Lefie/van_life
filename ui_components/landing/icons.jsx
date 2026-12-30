import React from "react"

function Icon({ children }) {
    return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            {children}
        </svg>
    )
}

export const Arrow = () => <Icon><path d="M4 12h16M13 5l7 7-7 7" /></Icon>
export const Plus = () => <Icon><path d="M12 5v14M5 12h14" /></Icon>
export const Pause = () => <Icon><path d="M9 6v12M15 6v12" /></Icon>
export const Play = () => <Icon><path d="M8 5l11 7-11 7Z" /></Icon>
