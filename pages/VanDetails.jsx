import React, { useContext, useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { getVanById, get_user_info } from "../apis";
import { UserLoginContext } from "../context/UserLoginContext";
import SiteNav from "../ui_components/SiteNav";
import BookingBox from "../ui_components/van/BookingBox";
import SaveButton from "../ui_components/van/SaveButton";
import { ArrowBack } from "../ui_components/van/icons";
import KeepSpot from "../ui_components/vans/KeepSpot";
import VanCard from "../ui_components/vans/VanCard";
import { pickForShelf } from "../ui_components/vans/listing";
import { lastVans, loadVans } from "../ui_components/vans/vanStore";
import { typeName } from "../ui_components/landing/chooseVans";
import "../design-system/tokens.css";
import "../design-system/components.css";
import "../ui_components/vans/vans.css";
import "../ui_components/van/van.css";

const MORE = 4

// a new van starts with a fresh page
export default function VanDetails() {
    const { id } = useParams()
    return <VanPage key={id} id={id} />
}

function VanPage({ id }) {
    const { loginStatus, isHost } = useContext(UserLoginContext)
    const { state, ...location } = useLocation()
    const navigate = useNavigate()

    // a van opened from the list shows at once and refreshes quietly
    const [vans, setVans] = useState(() => lastVans() ?? [])
    const [van, setVan] = useState(() => vans.find(v => v._id === id) ?? null)
    const [error, setError] = useState(null)
    const [attempt, setAttempt] = useState(0)
    const [owner, setOwner] = useState(null)

    // Set when someone comes back from logging in. Used once, so a refresh starts normally.
    const [trip] = useState(state?.trip)
    const [entry] = useState(() => trip?.entry ?? state?.entry ?? window.history.state?.idx ?? 0)
    useEffect(() => {
        if (trip) navigate(location, { replace: true, state: { entry } })
    }, [])

    useEffect(() => {
        let current = true
        setError(null)
        getVanById(id)
            .then(found => { if (current) setVan(found) })
            .catch(err => { if (current) setError(err?.status === 404 ? "missing" : "failed") })
        return () => { current = false }
    }, [id, attempt])

    useEffect(() => {
        if (vans.length > 0) return
        let current = true
        // without the list, the page simply has no "more vans"
        loadVans().then(list => { if (current) setVans(list) }).catch(() => {})
        return () => { current = false }
    }, [])

    useEffect(() => {
        if (!van?.hostId) return
        let current = true
        get_user_info(van.hostId)
            .then(user => { if (current) setOwner(user?.name ?? null) })
            .catch(() => {})
        return () => { current = false }
    }, [van?.hostId])

    // to wherever they came from, or the list if this page was opened directly
    function goBack() {
        const here = window.history.state?.idx ?? 0
        if (entry > 0) navigate(entry - 1 - here)
        else navigate("/vans")
    }

    const back = <button type="button" className="link plain" onClick={goBack}><ArrowBack />Back</button>

    if (!van || error === "missing") {
        return (
            <Frame>
                {error
                    ? <div className="p mist sorry" role="alert">
                        <h1 className="heading">{error === "missing" ? "We couldn’t find this van." : "We couldn’t load this van."}</h1>
                        <p>{error === "missing" ? "It may no longer be listed." : "Check your connection, then try again."}</p>
                        {error === "failed" && <button type="button" className="btn" onClick={() => setAttempt(n => n + 1)}>Try again</button>}
                        <Link className={error === "missing" ? "btn" : "link"} to="/vans">See our vans</Link>
                    </div>
                    : <>
                        <div className="photo" />
                        <p className="wait" role="status">Loading the van…</p>
                    </>}
            </Frame>
        )
    }

    const alike = vans.filter(v => v.type === van.type)
    const more = pickForShelf(alike.filter(v => v._id !== van._id && v.imageUrl !== van.imageUrl)).slice(0, MORE)

    return (
        <Frame>
            <KeepSpot name={`van ${id}`}>
                <div className="photo">
                    <img src={van.imageUrl} alt={`${van.name}, a ${van.type} camper van`} onError={(e) => { e.currentTarget.style.visibility = "hidden" }} />
                    {loginStatus && !isHost && <SaveButton vanId={van._id} />}
                </div>
                <div className="under">
                    <div className="about">
                        {back}
                        <h1 className="display">{van.name}</h1>
                        <p className="text">{van.description}</p>
                        <dl className="facts">
                            <div><dt>Type</dt><dd className="name">{typeName(van.type)}</dd></div>
                            {owner && <div>
                                <dt>Owner</dt>
                                <dd><Link className="link" to={`/vans/hosts/${owner.toLowerCase()}`} state={{ name: owner }}>See {owner}’s vans</Link></dd>
                            </div>}
                        </dl>
                    </div>
                    <BookingBox van={van} host={owner} trip={trip} entry={entry} />
                </div>
            </KeepSpot>
            {more.length > 0 && <section className="vanlist alike" aria-labelledby="alike">
                <div className="intro">
                    <h2 className="heading" id="alike">More {van.type} vans</h2>
                    <Link className="link" to={`/vans?type=${van.type}`}>See all {alike.length}</Link>
                </div>
                <div className="row">
                    {more.map(v => <VanCard key={v._id} van={v} />)}
                </div>
            </section>}
        </Frame>
    )
}

function Frame({ children }) {
    return (
        <div className="vl page vanpage">
            <SiteNav />
            <main>{children}</main>
            <footer className="foot">© 2022 #VANLIFE</footer>
        </div>
    )
}
