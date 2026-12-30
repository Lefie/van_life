import React, { useEffect, useRef } from "react"
import { Link } from "react-router-dom"
import { Arrow } from "../landing/icons"
import { Close } from "./icons"
import feltVan from "../../assets/felt-van.png"

// Asks visitors to log in without taking them off the van's page.
// trip travels along to the login page, which sends people back here.
export default function LoginDialog({ open, onClose, vanName, trip }) {
    const dialog = useRef(null)

    useEffect(() => {
        if (open) dialog.current.showModal()
        else dialog.current.close()
    }, [open])

    return (
        <dialog
            className="ask"
            ref={dialog}
            aria-labelledby="ask-title"
            onClose={onClose}
            onClick={(e) => { if (e.target === dialog.current) onClose() }}
        >
            <div className="scene" aria-hidden="true">
                <svg viewBox="0 0 440 210" preserveAspectRatio="xMidYMax slice" width="100%" height="100%">
                    <defs>
                        {/* wobbly edges and a soft grain, to match the felt van */}
                        <filter id="felt" x="-5%" y="-10%" width="110%" height="120%">
                            <feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="2" seed="4" result="wobble" />
                            <feDisplacementMap in="SourceGraphic" in2="wobble" scale="3.5" result="shape" />
                            <feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="2" seed="8" result="grain" />
                            <feDiffuseLighting in="grain" surfaceScale=".55" lightingColor="#fff" result="light">
                                <feDistantLight azimuth="235" elevation="58" />
                            </feDiffuseLighting>
                            <feComposite in="shape" in2="light" operator="arithmetic" k1="1.17" k2="0" k3="0" k4="0" result="lit" />
                            <feComposite in="lit" in2="shape" operator="in" result="felt" />
                            <feDropShadow in="felt" dx="0" dy="-1" stdDeviation="2.5" floodColor="#14261b" floodOpacity=".22" />
                        </filter>
                    </defs>
                    <path filter="url(#felt)" fill="#c0d6b6" d="M-12 128 C50 96 92 92 138 116 C178 82 232 76 282 112 C330 90 384 92 452 122 V224 H-12Z" />
                    <path filter="url(#felt)" fill="#9db594" d="M-12 158 C70 126 132 134 196 150 C268 122 348 122 452 154 V224 H-12Z" />
                    <path filter="url(#felt)" fill="#7c9a72" d="M-12 180 C120 172 320 172 452 180 V224 H-12Z" />
                </svg>
                <img src={feltVan} alt="" />
            </div>
            <button type="button" className="x" aria-label="Close" onClick={onClose}><Close /></button>
            <div className="words">
                <h2 className="heading" id="ask-title">Log in to begin your trip</h2>
                <p>You’ll come straight back to {vanName} {trip.start ? "with your dates still picked." : "to pick your dates."}</p>
                <Link className="btn" to="/login" state={{ trip }}>Log in <Arrow /></Link>
                <Link className="btn second" to="/register" state={{ trip }}>Sign up <Arrow /></Link>
            </div>
        </dialog>
    )
}
