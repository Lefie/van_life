import React, { useContext, useEffect, useRef, useState } from "react"
import { Link } from "react-router-dom"
import { get_booked_dates, send_request } from "../../apis"
import { UserLoginContext } from "../../context/UserLoginContext"
import { Arrow } from "../landing/icons"
import { isCalm } from "../landing/scroll"
import Calendar from "./Calendar"
import LoginDialog from "./LoginDialog"
import { countDays, dayCount, dollars, fromISO, isTaken, longDay, range, shortDay, toISO } from "./dates"
import { ArrowBack, Tick, Warning } from "./icons"

const PROBLEMS = {
    taken: "Some of those days are already booked, so this didn’t go through. Please pick new dates.",
    asked: "You already asked for some of these days.",
    refused: "Your request wasn’t sent. Please try again.",
    offline: "We lost the connection, so we can’t tell if this was sent. Check your trips before you try again.",
    loggedOut: "You’ve been logged out, so your request wasn’t sent. Log in to finish.",
}

// The green box on a van's page. One step at a time: price, dates, review, sent.
// The host answers later, so nothing is booked or paid here.
// trip is set when someone comes back from logging in. entry is where this visit
// started in the browser's history, so Back still works after the login page.
export default function BookingBox({ van, host, trip, entry }) {
    const { loginStatus, isHost, username, logout } = useContext(UserLoginContext)
    const resuming = Boolean(trip) && loginStatus && !isHost

    const [step, setStep] = useState(resuming ? "dates" : "price")
    const [first, setFirst] = useState(() => trip?.start ? fromISO(trip.start) : null)
    const [last, setLast] = useState(() => trip?.end ? fromISO(trip.end) : null)
    const [note, setNote] = useState("")
    const [sending, setSending] = useState(false)
    const [problem, setProblem] = useState(null)
    const [asking, setAsking] = useState(false)

    // Without this list the calendar can't cross out taken days, but the server still refuses them.
    const [booked, setBooked] = useState([])
    const [checks, setChecks] = useState(0)
    useEffect(() => {
        let current = true
        get_booked_dates(van._id)
            .then(list => { if (current) setBooked(list.map(trip => ({ first: fromISO(trip.start_date), last: fromISO(trip.end_date) }))) })
            .catch(() => {})
        return () => { current = false }
    }, [van._id, checks])

    // dates picked before the list arrived, for example before logging in, may be gone by now
    useEffect(() => {
        if ((step === "dates" || step === "review") && !sending && first && isTaken(booked, first, last ?? first)) pickAgain()
    }, [booked])

    const days = first && last ? countDays(first, last) : 0
    const total = dollars(days * van.price)

    // on every new step, bring the box into view and start keyboard and screen reader users there
    const box = useRef(null)
    const lastStep = useRef(resuming ? null : step)
    // steps fade in, but not the price when the page first opens
    const [moved, setMoved] = useState(false)
    useEffect(() => {
        if (lastStep.current === step) return
        lastStep.current = step
        const start = box.current.querySelector("h2") ?? box.current.querySelector(".btn")
        start?.focus({ preventScroll: true })
        const top = box.current.getBoundingClientRect().top
        if (top < 76 || top > window.innerHeight * 0.4) {
            window.scrollTo({ top: window.scrollY + top - 84, behavior: isCalm() ? "auto" : "smooth" })
        }
    }, [step])

    function goTo(next) {
        setProblem(null)
        setMoved(true)
        setStep(next)
    }

    function begin() {
        if (loginStatus) goTo("dates")
        else setAsking(true)
    }

    function pickAgain() {
        setFirst(null)
        setLast(null)
        goTo("dates")
        setProblem("taken")
    }

    function startOver() {
        setFirst(null)
        setLast(null)
        goTo("price")
    }

    async function send() {
        if (sending) return
        setSending(true)
        setProblem(null)
        try {
            await send_request({ van_id: van._id, startDate: toISO(first), endDate: toISO(last), note: note.trim() })
            setNote("")
            goTo("sent")
        } catch (err) {
            if (err?.code === "already_asked") setProblem("asked")
            else if (err?.status === 409) {
                pickAgain()
                setChecks(n => n + 1)
            } else if (err?.status === 401) {
                logout(false)
                setProblem("loggedOut")
            } else setProblem(err?.status ? "refused" : "offline")
        } finally {
            setSending(false)
        }
    }

    const hostName = host ?? "the host"

    // logging out midway leaves the review open, with the way back in
    const mustLogIn = !loginStatus && step === "review"

    return (
        <div className="p mist booking" ref={box}>
            {step === "price" && <>
                <p className={moved ? "swap" : ""}><span className="title">{dollars(van.price)}</span><span className="quiet">/day</span></p>
                {loginStatus && isHost
                    ? <p className="quiet">You’re signed in as a host. To rent a van, sign in as a traveler.</p>
                    : <button type="button" className={`btn ${moved ? "swap" : ""}`} onClick={begin}>Begin your trip <Arrow /></button>}
            </>}

            {step === "dates" && <div className="swap">
                <button type="button" className="link plain" onClick={() => goTo("price")}><ArrowBack />Back to the van</button>
                <h2 className="heading" tabIndex={-1}>When do you want to go?</h2>
                {problem === "taken" && <div className="msg no" role="alert"><Warning /><span>{PROBLEMS.taken}</span></div>}
                <Calendar first={first} last={last} booked={booked} onChange={(a, b) => { setProblem(null); setFirst(a); setLast(b) }} />
                <div className="sum" aria-live="polite">
                    <span>{!first ? "Pick your first day." : !last ? `${shortDay(first)}. Now pick your last day.` : range(first, last)}</span>
                    {days > 0 && <span className="amount">
                        <span className="name">{total}</span>
                        <span className="quiet">{dayCount(days)}</span>
                    </span>}
                </div>
                <button type="button" className="btn" disabled={!days} onClick={() => goTo("review")}>Continue <Arrow /></button>
            </div>}

            {step === "review" && <div className="swap">
                <button type="button" className="link plain" disabled={sending} onClick={() => goTo("dates")}><ArrowBack />Change dates</button>
                <h2 className="heading" tabIndex={-1}>Request to book</h2>
                <dl className="facts">
                    <div><dt>First day</dt><dd>{longDay(first)}</dd></div>
                    <div><dt>Last day</dt><dd>{longDay(last)}</dd></div>
                </dl>
                <div className="sum">
                    <span>Total<span className="quiet">{dollars(van.price)}/day for {dayCount(days)}</span></span>
                    <span className="title">{total}</span>
                </div>
                <div className="field">
                    <label htmlFor="note">Say hello to {hostName} (optional)</label>
                    <textarea className="in" id="note" rows={3} maxLength={500} value={note} disabled={sending} onChange={(e) => setNote(e.target.value)} />
                </div>
                {problem && <div className="msg no" role="alert"><Warning /><span>{PROBLEMS[problem]}</span></div>}
                {(problem === "offline" || problem === "asked") && <Link className="link" to={`/${username}/upcoming_rental`}>See your trips</Link>}
                {mustLogIn
                    ? <button type="button" className="btn" onClick={() => setAsking(true)}>Log in <Arrow /></button>
                    : problem !== "asked" && <button type="button" className="btn" disabled={sending} onClick={send}>
                        {sending ? "Sending…" : problem ? "Try again" : "Send request"} <Arrow />
                    </button>}
                <p className="small">You only pay if {hostName} says yes.</p>
            </div>}

            {step === "sent" && <div className="swap booked">
                <span className="tick"><Tick /></span>
                <h2 className="title" tabIndex={-1}>Request sent.</h2>
                <p>You asked for {van.name}, {range(first, last)}. You’ll see {host ? `${host}’s` : "the"} answer in your inbox.</p>
                <Link className="btn" to={`/${username}/upcoming_rental`}>See your trips <Arrow /></Link>
                <button type="button" className="link plain" onClick={startOver}><ArrowBack />Back to the van</button>
            </div>}

            <LoginDialog
                open={asking}
                onClose={() => setAsking(false)}
                trip={{ to: `/vans/${van._id}`, name: van.name, entry, start: first && toISO(first), end: last && toISO(last) }}
            />
        </div>
    )
}
