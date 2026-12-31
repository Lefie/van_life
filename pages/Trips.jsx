import React, { useContext, useEffect, useRef, useState } from "react"
import { Link, useLocation, useNavigate, useNavigationType, useParams } from "react-router-dom"
import { add_to_saved_vans, remove_from_saved_vans } from "../apis"
import { UserLoginContext } from "../context/UserLoginContext"
import SiteNav from "../ui_components/SiteNav"
import { Arrow } from "../ui_components/landing/icons"
import { isCalm } from "../ui_components/landing/scroll"
import CanceledNote from "../ui_components/trips/CanceledNote"
import CurrentTrip from "../ui_components/trips/CurrentTrip"
import { DrivingVan, ParkedVan } from "../ui_components/trips/FeltVans"
import Gallery from "../ui_components/trips/Gallery"
import SavedCard from "../ui_components/trips/SavedCard"
import PendingList from "../ui_components/trips/PendingList"
import TripCard from "../ui_components/trips/TripCard"
import TripDialog from "../ui_components/trips/TripDialog"
import { TABS, tabOf, withoutTab } from "../ui_components/trips/tabs"
import { daysUntil, loadTrips, startsIn } from "../ui_components/trips/tripData"
import KeepSpot, { hasSpot } from "../ui_components/vans/KeepSpot"
import "../design-system/tokens.css"
import "../design-system/components.css"
import "../ui_components/trips/trips.css"
import "../ui_components/host/host.css"

// A quick load shows no van at all. Once it is there, it gets time to arrive and drive off.
const PATIENCE = 400
const ARRIVE = 1100
const DEPART = 750
const wait = (ms) => new Promise(done => setTimeout(done, ms))

export default function Trips() {
    const { username } = useParams()
    const { pathname } = useLocation()
    const tab = tabOf(pathname)
    const home = withoutTab(pathname).replace(/\/$/, "")
    const { data: loaded, failed, phase, retry, goLogIn } = useTrips()
    const hearts = useHearts()
    // going back returns to the same spot, so nothing may open and push the page down
    const arrival = useNavigationType()
    const [cameBack] = useState(() => arrival === "POP" && hasSpot("trips"))

    // trips and requests canceled since the page loaded, and the one still being told about
    const [canceled, setCanceled] = useState([])
    const [note, setNote] = useState(null)
    useEffect(() => setNote(null), [tab])

    const data = loaded && {
        ...loaded,
        coming: loaded.coming?.filter(trip => !canceled.includes(trip.id)),
        pending: loaded.pending?.filter(trip => !canceled.includes(trip.id)),
        saved: loaded.saved?.filter(van => !hearts.removed.includes(van._id)),
    }

    const [trip, setTrip] = useState(null)
    const [open, setOpen] = useState(false)
    const show = (chosen) => { setNote(null); setTrip(chosen); setOpen(true) }

    function finishCancel(gone) {
        setOpen(false)
        setCanceled(list => [...list, gone.id])
        setNote(gone)
    }

    const ready = phase === "ready"
    const cards = {
        coming: (item) => ({ id: item.id, card: <TripCard trip={item} fact={startsIn(item.first)} onOpen={show} /> }),
        past: (item) => ({ id: item.id, card: <TripCard trip={item} onOpen={show} /> }),
        saved: (van) => ({ id: van._id, card: <SavedCard van={van} saved={!hearts.removed.includes(van._id)} failed={hearts.failed === van._id} onToggle={() => hearts.toggle(van._id)} /> }),
    }

    const pending = tab === "coming" && data?.pending
    // with requests waiting, "No trips yet" would only be in the way
    const bare = pending?.length > 0 && data.coming?.length === 0

    return (<>
        <div className={`vl page tripspage${cameBack ? " cameback" : ""}`}>
            <SiteNav />
            <main>
                <KeepSpot name="trips" ready={ready}>
                    <div className="head">
                        <h1 className="display">Your trips</h1>
                        <p>{greeting(username, ready ? data : null)}</p>
                    </div>
                    {ready && data?.calledOff && <CalledOff update={data.calledOff} />}
                    {ready && data?.now.map(item => <CurrentTrip key={item.id} trip={item} onOpen={show} />)}
                    <nav className="triptabs" aria-label="Your trips">
                        {TABS.map(({ key, label, path }) => (
                            <Link key={key} to={home + path} aria-current={key === tab ? "page" : undefined}>
                                {label}{ready && data?.[key]?.length > 0 && <span className="count">&nbsp;({data[key].length})</span>}
                            </Link>
                        ))}
                    </nav>
                    {(phase === "driving" || phase === "leaving") && <DrivingVan leaving={phase === "leaving"}>Loading your trips</DrivingVan>}
                    {ready && <div className="fade" key={tab}>
                        {note && tab === "coming" && <CanceledNote trip={note} onClose={() => setNote(null)} />}
                        {failed || !data[tab]
                            ? <Sorry tab={tab} onRetry={retry} />
                            : !bare && <Gallery items={data[tab].map(cards[tab])} empty={<ParkedVan tab={tab}>{nothing(tab, data)}</ParkedVan>} />}
                        {pending?.length > 0 && <PendingList requests={pending} onOpen={show} />}
                        {!failed && tab === "coming" && !data.pending && <p className="undone" role="alert">We couldn’t load your requests. Refresh the page to try again.</p>}
                    </div>}
                </KeepSpot>
            </main>
            <footer className="foot">© 2022 #VANLIFE</footer>
        </div>
        <div className="vl hostpage">
            <TripDialog trip={trip} open={open} onClose={() => setOpen(false)} onCanceled={finishCancel} onLoggedOut={goLogIn} />
        </div>
    </>)
}

// Hearts on saved vans. Emptying one takes the van off the page at once, and it
// comes back if the server says no.
function useHearts() {
    const [removed, setRemoved] = useState([])
    const [failed, setFailed] = useState(null)
    const busy = useRef(new Set())
    const mark = (id, saved) => setRemoved(list => saved ? list.filter(other => other !== id) : [...list, id])

    async function toggle(id) {
        if (busy.current.has(id)) return
        busy.current.add(id)
        const saved = !removed.includes(id)
        setFailed(null)
        mark(id, !saved)
        try {
            const res = await (saved ? remove_from_saved_vans(id) : add_to_saved_vans(id))
            if (res?.status >= 400) throw res
        } catch {
            mark(id, saved)
            setFailed(id)
        } finally {
            busy.current.delete(id)
        }
    }

    return { removed, failed, toggle }
}

// phase: quiet, then driving and leaving if it takes a moment, then ready
function useTrips() {
    const { logout } = useContext(UserLoginContext)
    const navigate = useNavigate()
    const { pathname } = useLocation()
    const [attempt, setAttempt] = useState(0)
    const [state, setState] = useState({ data: null, failed: false, phase: "quiet" })

    function goLogIn() {
        logout(false)
        navigate("/login", { replace: true, state: pathname })
    }

    useEffect(() => {
        let current = true
        let since = null
        const set = (next) => { if (current) setState(now => ({ ...now, ...next })) }
        const slow = setTimeout(() => {
            since = Date.now()
            set({ phase: "driving" })
        }, PATIENCE)

        async function load() {
            const result = await loadTrips().then(data => ({ data, failed: false }), problem => ({ data: null, failed: true, problem }))
            clearTimeout(slow)
            if (!current) return
            if (result.problem?.loggedOut) {
                goLogIn()
                return
            }
            if (since && !isCalm()) {
                await wait(ARRIVE - (Date.now() - since))
                set({ phase: "leaving" })
                await wait(DEPART)
            }
            set({ data: result.data, failed: result.failed, phase: "ready" })
        }
        load()

        return () => {
            current = false
            clearTimeout(slow)
        }
    }, [attempt])

    function retry() {
        setState({ data: null, failed: false, phase: "quiet" })
        setAttempt(n => n + 1)
    }

    return { ...state, retry, goLogIn }
}

// a host canceled something. The inbox says why.
function CalledOff({ update }) {
    const what = update.kind === "request_removed" ? "request for" : "trip in"
    return (
        <div className="vl hostpage">
            <section className="wait2" aria-label="Changed trip">
                <p><strong>Your {what} {update.van_name} is canceled.</strong></p>
                <Link className="btn" to="/inbox">Read why <Arrow /></Link>
            </section>
        </div>
    )
}

function Sorry({ tab, onRetry }) {
    return (
        <div className="p mist sorry" role="alert">
            <h2 className="heading">We couldn’t load your {tab === "saved" ? "saved vans" : "trips"}.</h2>
            <p>Check your connection, then try again.</p>
            <button type="button" className="btn" onClick={onRetry}>Try again</button>
        </div>
    )
}

function nothing(tab, data) {
    if (tab === "saved") return "No saved vans yet"
    if (tab === "past") return "No past trips yet"
    return data.now.length > 0 || data.past?.length > 0 ? "No trips coming up" : "No trips yet"
}

function greeting(name, data) {
    if (!data) return `Welcome, ${name}.`
    const next = data.coming?.[0]
    const known = next || data.now.length > 0 || data.past?.length > 0 || data.saved?.length > 0
    const hello = `Welcome${known ? " back" : ""}, ${name}.`
    if (!next) return hello
    const days = daysUntil(next.first)
    return `${hello} Your next one starts ${days <= 0 ? "today" : days === 1 ? "tomorrow" : `in ${days} days`}.`
}
