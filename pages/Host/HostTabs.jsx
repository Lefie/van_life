import React, { useContext } from "react"
import { NavLink, Outlet, useLocation, useOutletContext } from "react-router-dom"
import { UserLoginContext } from "../../context/UserLoginContext"
import Note from "../../ui_components/host/Note"
import { count } from "../../ui_components/host/hostData"
import { daysUntil } from "../../ui_components/trips/tripData"

const TABS = [["Trips", ""], ["Vans", "/vans"], ["Income", "/income"], ["Reviews", "/reviews"]]

// The welcome and the four tabs of the dashboard.
export default function HostTabs() {
    const host = useOutletContext()
    const { username } = useContext(UserLoginContext)
    const { pathname } = useLocation()

    return (
        <>
            <div className="hd2">
                <h1 className="display" tabIndex={-1}>Welcome{host.vans.length > 0 && " back"}, {username}</h1>
                <p>{hello(host)}</p>
            </div>
            <nav className="tabs2" aria-label="Dashboard">
                {TABS.map(([label, path]) => <NavLink key={label} to={host.base + path} end>{label}</NavLink>)}
            </nav>
            <div className="fade" key={pathname}>
                {host.note && <Note onClose={host.hush}>{host.note}</Note>}
                <Outlet context={host} />
            </div>
        </>
    )
}

function hello({ vans, trips }) {
    if (vans.length === 0) return "List your first van to start hosting."
    const hosting = `You’re hosting ${count(vans.length, "van")}.`
    const out = trips.filter(trip => trip.when === "now").length
    if (out > 0) {
        const who = out === vans.length && out > 1 ? (out === 2 ? "Both are" : `All ${out} are`) : out === 1 ? "One is" : `${out} are`
        return `${hosting} ${who} on the road right now.`
    }
    const next = trips.find(trip => trip.when === "coming")
    return next ? `${hosting} ${next.van.name} leaves in ${count(daysUntil(next.first), "day")}.` : hosting
}
