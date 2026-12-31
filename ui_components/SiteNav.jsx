import React, { useContext, useRef } from "react"
import { Link, NavLink } from "react-router-dom"
import { UserLoginContext } from "../context/UserLoginContext"
import { useInboxCount } from "./inbox/inboxCount"
import { clamp, isCalm, useScrollPaint } from "./landing/scroll"

// The menu on every redesigned page. It draws in toward the middle over the
// first screen of scrolling, and widens again on the way back to the top.
export default function SiteNav() {
    const { loginStatus, isHost, username, home, logout } = useContext(UserLoginContext)
    const hosting = loginStatus && isHost
    const bar = useRef(null)
    const news = useInboxCount()

    // --k goes from 0, full width, to 1, narrowest
    useScrollPaint(() => {
        const vh = window.innerHeight
        const k = isCalm() ? 0 : clamp((window.scrollY - vh * 0.2) / (vh * 0.9))
        bar.current.style.setProperty("--k", (k * k * (3 - 2 * k)).toFixed(4))
    })

    return (
        <header className="top" ref={bar}>
            <div className={hosting ? "nav hosting" : "nav"}>
                <Link className="logo" to={home} onClick={() => window.scrollTo(0, 0)}>vanlife</Link>
                <nav aria-label="Main">
                    {loginStatus && (isHost
                        ? <NavLink to={home}>Dashboard</NavLink>
                        : <NavLink to={home}>Trips</NavLink>)}
                    {loginStatus && <NavLink to="/inbox">
                        Inbox{news > 0 && <span className="badge" aria-label={`${news} new`}>{news}</span>}
                    </NavLink>}
                    <NavLink to="/vans" end>Our vans</NavLink>
                    {(!loginStatus || hosting) &&
                        <Link className="wide" to={hosting ? `/host/${username}/vans/van/new` : "/register"} state={hosting ? undefined : { host: true }}>List your van</Link>}
                    {loginStatus
                        ? <button type="button" onClick={logout}>Log out</button>
                        : <Link to="/login">Get started</Link>}
                </nav>
            </div>
        </header>
    )
}
