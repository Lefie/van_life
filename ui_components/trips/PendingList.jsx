import React from "react"
import { shortRange } from "../van/dates"

// Vans someone asked for. Kept apart from booked trips, since these can still be turned down.
export default function PendingList({ requests, onOpen }) {
    return (
        <section className="vl hostpage pending" aria-labelledby="pending">
            <h2 className="heading nexth" id="pending">Pending</h2>
            <ul className="outs few">
                {requests.map(item => (
                    <li key={item.id}>
                        <button type="button" className="outc pend" aria-haspopup="dialog" onClick={() => onOpen(item)}>
                            <span className="th">{item.van.imageUrl && <img src={item.van.imageUrl} alt="" onError={(e) => { e.currentTarget.style.visibility = "hidden" }} />}</span>
                            <span className="ob">
                                <span className="name">{item.name}</span>
                                <span>{shortRange(item.first, item.last)}</span>
                                <span className="quiet">Waiting for {item.host ?? "the host"}</span>
                            </span>
                        </button>
                    </li>
                ))}
            </ul>
        </section>
    )
}
