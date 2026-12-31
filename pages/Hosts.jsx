import React, { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { get_list_of_hosts_names } from "../apis"
import SiteNav from "../ui_components/SiteNav"
import { Arrow } from "../ui_components/landing/icons"
import "../design-system/tokens.css"
import "../design-system/components.css"
import "../ui_components/vans/vans.css"

// Everyone who rents out vans.
export default function Hosts() {
    const [hosts, setHosts] = useState(null)
    const [failed, setFailed] = useState(false)
    const [attempt, setAttempt] = useState(0)

    useEffect(() => {
        let current = true
        setFailed(false)
        get_list_of_hosts_names()
            .then(list => {
                if (!Array.isArray(list)) throw list
                if (current) setHosts(list)
            })
            .catch(() => { if (current) setFailed(true) })
        return () => { current = false }
    }, [attempt])

    return (
        <div className="vl page vanlist">
            <SiteNav />
            <main>
                <div className="head">
                    <h1 className="display">Our hosts</h1>
                    <p role="status">{!hosts && !failed && "Loading the hosts…"}</p>
                </div>
                {failed && <div className="p mist sorry" role="alert">
                    <h2 className="heading">We couldn’t load the hosts.</h2>
                    <p>Check your connection, then try again.</p>
                    <button type="button" className="btn" onClick={() => setAttempt(n => n + 1)}>Try again</button>
                </div>}
                {hosts && <ul className="hostnames">
                    {hosts.map(host => (
                        <li key={host._id}><Link to={`/vans/hosts/${encodeURIComponent(host.name.toLowerCase())}`}><span className="name">{host.name}</span><Arrow /></Link></li>
                    ))}
                </ul>}
            </main>
            <footer className="foot">© 2022 #VANLIFE</footer>
        </div>
    )
}
