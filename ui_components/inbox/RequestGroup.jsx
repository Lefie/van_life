import React, { useId, useState } from "react"
import { count } from "../host/hostData"
import { dayCount, dollars, countDays, fromISO, shortRange } from "../van/dates"
import { Down } from "../van/icons"
import { dayWord } from "./updateWords"

// Everyone waiting for one van, oldest first. The heading folds the list away.
export default function RequestGroup({ requests, leaving, busy, onAccept, onDecline }) {
    const [open, setOpen] = useState(true)
    const list = useId()
    const [{ van_name, image }] = requests
    const left = requests.filter(item => !leaving.includes(item._id)).length

    return (
        <div className={`req ${left === 0 ? "out" : ""}`}>
            <div>
                <section className="grp">
                    <h3>
                        <button type="button" className="ghb" aria-expanded={open} aria-controls={list} onClick={() => setOpen(now => !now)}>
                            <span className="th">{image && <img src={image} alt="" onError={(e) => { e.currentTarget.style.visibility = "hidden" }} />}</span>
                            <span className="gt"><span className="name">{van_name}</span><span>{count(left || requests.length, "request")}</span></span>
                            <span className="chev"><Down /></span>
                        </button>
                    </h3>
                    <div className={`fold ${open ? "" : "shut"}`} id={list}>
                        <div>
                            <div className="its">
                                {requests.map(item => (
                                    <div key={item._id} className={`req ${leaving.includes(item._id) ? "out" : ""}`}>
                                        <div><Request item={item} busy={busy} onAccept={onAccept} onDecline={onDecline} /></div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>
            </div>
        </div>
    )
}

function Request({ item, busy, onAccept, onDecline }) {
    const first = fromISO(item.start_date)
    const last = fromISO(item.end_date)
    const who = item.who ?? "A traveler"
    return (
        <article className="it">
            <div>
                <div className="mt"><h4 className="name">{who}</h4><span className="quiet">{dayWord(item.created_at)}</span></div>
                <p><strong>{shortRange(first, last)} ({dayCount(countDays(first, last))}), {dollars(item.total)}</strong></p>
                <p>{item.finished_trips ? `${count(item.finished_trips, "finished trip")} on vanlife` : "First trip on vanlife"}</p>
                {item.note && <p className="say">“{item.note}”</p>}
            </div>
            <div className="do">
                <button type="button" className="btn" disabled={Boolean(busy)} aria-label={`Accept ${who}’s request`} onClick={() => onAccept(item)}>{busy === item._id ? "Accepting…" : "Accept"}</button>
                <button type="button" className="lite" disabled={Boolean(busy)} aria-label={`Decline ${who}’s request`} aria-haspopup="dialog" onClick={() => onDecline(item)}>Decline</button>
            </div>
        </article>
    )
}
