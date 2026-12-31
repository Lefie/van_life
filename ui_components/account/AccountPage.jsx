import React, { useLayoutEffect, useRef } from "react"
import { Link, useNavigate } from "react-router-dom"
import { ArrowBack, Warning } from "../van/icons"
import Reveal from "./Reveal"
import friendsByVan from "../../assets/account/friends-by-van.jpg"
import "../../design-system/tokens.css"
import "../../design-system/components.css"
import "./account.css"

// Shared by log in and sign up: the photo on one side, the words and form on the other.
// trip is set when a visitor was about to book a van.
export default function AccountPage({ title, lead, trip, children }) {
    const navigate = useNavigate()
    const heading = useRef(null)

    useLayoutEffect(() => {
        window.scrollTo(0, 0)
        heading.current.focus({ preventScroll: true })
    }, [])

    // to wherever they came from, or a sensible page if this one was opened directly
    function goBack() {
        if (window.history.state?.idx > 0) navigate(-1)
        else navigate(trip?.to ?? "/")
    }

    return (
        <main className="vl account">
            <div className="pic">
                <button type="button" className="back" aria-label="Back" title="Back" onClick={goBack}><ArrowBack /></button>
                <img src={friendsByVan} alt="Two friends laughing over a meal beside a light blue camper van" />
            </div>
            <div className="info">
                <Link className="logo" to="/" onClick={() => window.scrollTo(0, 0)}>vanlife</Link>
                <div className="col">
                    <h1 className="heading" ref={heading} tabIndex={-1}><span className="fresh" key={title}>{title}</span></h1>
                    {lead && <p className="lead"><span className="fresh" key={lead}>{lead}</span></p>}
                    {children}
                </div>
            </div>
        </main>
    )
}

export function Problem({ children }) {
    return <Reveal>{children && <div className="msg no" role="alert"><Warning /><span>{children}</span></div>}</Reveal>
}
