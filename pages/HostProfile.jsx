import React, { useEffect, useState } from "react"
import { Link, useParams } from "react-router-dom"
import { getVansOwnedByEachHost, get_list_of_hosts_names } from "../apis"
import SiteNav from "../ui_components/SiteNav"
import KeepSpot from "../ui_components/vans/KeepSpot"
import VanCard from "../ui_components/vans/VanCard"
import { lowestPrice } from "../ui_components/vans/listing"
import "../design-system/tokens.css"
import "../design-system/components.css"
import "../ui_components/vans/vans.css"

// The host's name in the address is all this page needs, so it can be opened
// from a link or refreshed.
async function loadHost(slug) {
    const [hosts, vanData] = await Promise.all([get_list_of_hosts_names(), getVansOwnedByEachHost()])
    if (!Array.isArray(hosts)) throw hosts
    const matches = hosts.filter(host => host.name.toLowerCase() === slug.toLowerCase())
    if (matches.length === 0) return null
    const ids = matches.map(host => host._id)
    return {
        name: matches[0].name,
        vans: vanData.filter(owner => ids.includes(owner._id)).flatMap(owner => owner.vans)
    }
}

// Everything one host rents out, open to everyone.
export default function HostProfile() {
    const { name: slug } = useParams()
    const [status, setStatus] = useState("loading")
    const [host, setHost] = useState(null)
    const [attempt, setAttempt] = useState(0)

    useEffect(() => {
        let current = true
        setStatus("loading")
        loadHost(slug)
            .then(found => {
                if (!current) return
                setHost(found)
                setStatus(found ? "ready" : "missing")
            })
            .catch(err => {
                console.error(err)
                if (current) setStatus("error")
            })
        return () => { current = false }
    }, [slug, attempt])

    const vans = status === "ready" ? host.vans : []
    return (
        <div className="vl page vanlist">
            <SiteNav />
            <main>
                {(status === "loading" || status === "ready") && <div className="head">
                    <h1 className="display">{status === "ready" ? `${host.name}’s vans` : "Vans"}</h1>
                    <p role="status">
                        {status === "loading" && "Loading the vans…"}
                        {status === "ready" && (vans.length > 0
                            ? `${vans.length} ${vans.length === 1 ? "van" : "vans"}, from $${lowestPrice(vans)}/day.`
                            : "No vans listed right now.")}
                    </p>
                </div>}
                {status === "missing" && <div className="p mist sorry" role="alert">
                    <h1 className="heading">We couldn’t find a host with that name.</h1>
                    <Link className="btn" to="/vans">See our vans</Link>
                </div>}
                {status === "error" && <div className="p mist sorry" role="alert">
                    <h1 className="heading">We couldn’t load this host.</h1>
                    <p>Check your connection, then try again.</p>
                    <button type="button" className="btn" onClick={() => setAttempt(n => n + 1)}>Try again</button>
                </div>}
                {vans.length > 0 && <KeepSpot name={`host ${slug}`}>
                    <div className="all onehost">{vans.map(van => <VanCard key={van._id} van={van} />)}</div>
                </KeepSpot>}
            </main>
            <footer className="foot">© 2022 #VANLIFE</footer>
        </div>
    )
}
