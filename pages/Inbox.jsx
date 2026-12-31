import React, { useContext, useEffect, useRef, useState } from "react"
import { useNavigate } from "react-router-dom"
import { answer_request, close_update, get_inbox, mark_inbox_read } from "../apis"
import { UserLoginContext } from "../context/UserLoginContext"
import SiteNav from "../ui_components/SiteNav"
import Dialog from "../ui_components/host/Dialog"
import Note from "../ui_components/host/Note"
import { count } from "../ui_components/host/hostData"
import RequestGroup from "../ui_components/inbox/RequestGroup"
import Update from "../ui_components/inbox/Update"
import { refreshInboxCount } from "../ui_components/inbox/inboxCount"
import { listNames } from "../ui_components/inbox/updateWords"
import { ParkedVan } from "../ui_components/trips/FeltVans"
import { isCalm } from "../ui_components/landing/scroll"
import { dollars, fromISO, shortRange } from "../ui_components/van/dates"
import { Warning } from "../ui_components/van/icons"
import "../design-system/tokens.css"
import "../design-system/components.css"
import "../ui_components/trips/trips.css"
import "../ui_components/host/host.css"

// how long something takes to fold away
const FOLD = 620
const fold = () => new Promise(done => setTimeout(done, isCalm() ? 0 : FOLD))

const PROBLEMS = {
    changed: "That request changed in the meantime, so this list was updated.",
    failed: "That didn’t work. Please try again.",
}

// Requests to answer, for hosts, and updates, for everyone.
export default function Inbox() {
    const { isHost, home, logout } = useContext(UserLoginContext)
    const navigate = useNavigate()
    const [inbox, setInbox] = useState(null)
    const [failed, setFailed] = useState(false)
    // unread when the page opened. They keep their dot until someone leaves.
    const [fresh, setFresh] = useState([])
    const [leaving, setLeaving] = useState([])
    const [busy, setBusy] = useState(null)
    const [note, setNote] = useState(null)
    const [problem, setProblem] = useState(null)
    const [declining, setDeclining] = useState(null)
    const [asking, setAsking] = useState(false)

    function wentWrong(err) {
        if (err?.status !== 401) return false
        logout(false)
        navigate("/login", { replace: true, state: "/inbox" })
        return true
    }

    async function load() {
        setFailed(false)
        try {
            const found = await get_inbox()
            setInbox(found)
            const unread = found.updates.filter(update => !update.read).map(update => update._id)
            if (unread.length > 0) {
                setFresh(list => [...list, ...unread])
                await mark_inbox_read()
                refreshInboxCount()
            }
        } catch (err) {
            if (!wentWrong(err)) setFailed(true)
        }
    }
    // opening the page counts as reading it, so do that once
    const started = useRef(false)
    useEffect(() => {
        if (started.current) return
        started.current = true
        load()
    }, [])

    // everything the server no longer lists folds away first
    async function refresh() {
        const next = await get_inbox()
        setLeaving(inbox.requests.filter(old => !next.requests.some(item => item._id === old._id)).map(old => old._id))
        await fold()
        setInbox(next)
        setLeaving([])
        refreshInboxCount()
    }

    async function answer(item, yes) {
        if (busy) return
        setBusy(item._id)
        setNote(null)
        setProblem(null)
        const who = item.who ?? "The traveler"
        try {
            const { told } = await answer_request(item._id, yes)
            setAsking(false)
            await refresh()
            const others = told.filter(name => name !== item.who)
            setNote(yes
                ? `${who}’s trip is booked. ${who} paid ${dollars(item.total)}.${others.length ? ` We told ${listNames(others)} those days are taken.` : ""}`
                : `You declined ${who}’s request.`)
        } catch (err) {
            setAsking(false)
            if (wentWrong(err)) return
            const gone = err?.status === 409 || err?.status === 404
            setProblem(gone ? "changed" : "failed")
            if (gone) await refresh().catch(() => {})
        } finally {
            setBusy(null)
        }
    }

    async function close(id) {
        setProblem(null)
        setLeaving(list => [...list, id])
        try {
            await Promise.all([close_update(id), fold()])
            setInbox(now => ({ ...now, updates: now.updates.filter(update => update._id !== id) }))
        } catch (err) {
            // already closed somewhere else
            if (err?.status === 404) setInbox(now => ({ ...now, updates: now.updates.filter(update => update._id !== id) }))
            else if (!wentWrong(err)) setProblem("failed")
        } finally {
            setLeaving(list => list.filter(other => other !== id))
        }
    }

    // one group for each van, the longest wait first
    const byVan = new Map()
    for (const item of inbox?.requests ?? []) byVan.set(item.van_id, [...(byVan.get(item.van_id) ?? []), item])
    const groups = [...byVan]
    return (
        <div className="vl page hostpage">
            <SiteNav />
            <main>
                <div className="hd2">
                    <h1 className="display" tabIndex={-1}>Inbox</h1>
                    <p>{inbox && summary(inbox, inbox.updates.filter(update => fresh.includes(update._id)).length, isHost)}</p>
                </div>
                {failed && <div className="wrap" role="alert">
                    <p>We couldn’t load your inbox.</p>
                    <button type="button" className="link" onClick={load}>Try again</button>
                </div>}
                {inbox && <div className="fade">
                    {note && <Note onClose={() => setNote(null)}>{note}</Note>}
                    {problem && <div className="wrap"><div className="msg no" role="alert"><Warning /><span>{PROBLEMS[problem]}</span></div></div>}
                    {groups.length > 0 && <section className="wrap" aria-labelledby="requests">
                        <h2 className="heading" id="requests">Requests</h2>
                        <div className="reqs">
                            {groups.map(([van, requests]) => (
                                <RequestGroup
                                    key={van}
                                    requests={requests}
                                    leaving={leaving}
                                    busy={busy}
                                    onAccept={item => answer(item, true)}
                                    onDecline={item => { setDeclining(item); setAsking(true) }}
                                />
                            ))}
                        </div>
                    </section>}
                    {inbox.updates.length > 0 && <section className="wrap" aria-labelledby="updates">
                        <h2 className="heading" id="updates">Updates</h2>
                        {inbox.updates.map(update => (
                            <Update key={update._id} update={update} home={home} fresh={fresh.includes(update._id)} leaving={leaving.includes(update._id)} onClose={() => close(update._id)} />
                        ))}
                    </section>}
                    {groups.length === 0 && inbox.updates.length === 0 && <div className="tripspage"><ParkedVan tab="inbox">No messages</ParkedVan></div>}
                </div>}
            </main>
            <Dialog open={asking} title="Decline this request?" busy={Boolean(busy)} onClose={() => setAsking(false)}>
                {declining && <>
                    <div className="which">
                        <img src={declining.image} alt="" onError={(e) => { e.currentTarget.style.visibility = "hidden" }} />
                        <div>
                            <p className="name">{declining.who}</p>
                            <p>{declining.van_name}, {shortRange(fromISO(declining.start_date), fromISO(declining.end_date))}</p>
                        </div>
                    </div>
                    <div className="lites">
                        <button type="button" className="lite" disabled={Boolean(busy)} onClick={() => setAsking(false)}>Go back</button>
                        <button type="button" className="lite no" disabled={Boolean(busy)} onClick={() => answer(declining, false)}>{busy ? "Declining…" : "Decline"}</button>
                    </div>
                </>}
            </Dialog>
            <footer className="foot">© 2022 #VANLIFE</footer>
        </div>
    )
}

function summary({ requests, updates }, news, isHost) {
    if (requests.length === 0 && updates.length === 0) return ""
    if (requests.length > 0) return requests.length === 1 ? "One request needs your answer." : `${requests.length} requests need your answer.`
    if (isHost) return "No requests waiting."
    return news > 0 ? `You have ${count(news, "new update")}.` : ""
}
