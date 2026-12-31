import React from "react"

function Icon({ size = 20, children }) {
    return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            {children}
        </svg>
    )
}

export const ArrowBack = () => <Icon><path d="M20 12H4M11 5l-7 7 7 7" /></Icon>
export const Next = () => <Icon><path d="m9 5 7 7-7 7" /></Icon>
export const Previous = () => <Icon><path d="m15 5-7 7 7 7" /></Icon>
export const Close = () => <Icon><path d="M6 6l12 12M18 6 6 18" /></Icon>
export const Tick = () => <Icon size={24}><path d="m4 12.5 5 5L20 6.5" /></Icon>
export const Warning = () => <Icon size={22}><circle cx="12" cy="12" r="9" /><path d="M12 7v6M12 16.5v.5" /></Icon>
export const Heart = () => <Icon><path d="M12 20.500S3.500 15.500 3.500 9.300A4.600 4.600 0 0 1 12 6.900a4.600 4.600 0 0 1 8.500 2.400c0 6.200-8.500 11.200-8.500 11.200Z" /></Icon>
export const Pen = () => <Icon><path d="M4 20l1-4.500L16.500 4l3.500 3.500L8.500 19 4 20ZM14 6.500 17.500 10" /></Icon>
export const Plus = () => <Icon size={28}><path d="M12 5v14M5 12h14" /></Icon>
export const Eye = () => <Icon size={22}><path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12Z" /><circle cx="12" cy="12" r="3" /></Icon>
export const Down = () => <Icon size={24}><path d="m5 9 7 7 7-7" /></Icon>
export const Camera = () => <Icon size={40}><path d="M4 8h3.500L9 5.500h6L16.500 8H20v11H4zM12 16.500a3.300 3.300 0 1 0 0-6.600 3.300 3.300 0 0 0 0 6.600Z" /></Icon>
