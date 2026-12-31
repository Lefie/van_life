import React from "react"
import { Link } from "react-router-dom"
import { typeName } from "../landing/chooseVans"
import { dollars } from "../van/dates"
import { Eye } from "../van/icons"

// A van's own card: its photo, what travelers read about it, and what its host can do.
export default function VanProfile({ van, editLink, onRemove }) {
    return (
        <section className="pcard" aria-labelledby="van-name">
            <div className="pph">
                <img src={van.imageUrl} alt={van.name} onError={(e) => { e.currentTarget.style.visibility = "hidden" }} />
                <div className="ibs">
                    <Link className="ib" to={`/vans/${van._id}`} aria-label="See it as a traveler" title="See it as a traveler"><Eye /></Link>
                </div>
            </div>
            <div className="pin">
                <div className="ptop">
                    <h1 className="title" id="van-name" tabIndex={-1}>{van.name}</h1>
                    <p className="ppr">{dollars(Number(van.price))}/day</p>
                </div>
                <p className="pty">{typeName(van.type)}</p>
                <p className="pds">{van.description}</p>
                <div className="lites">
                    <Link className="lite" to={editLink}>Edit van</Link>
                    <button type="button" className="lite no" aria-haspopup="dialog" onClick={onRemove}>Remove van</button>
                </div>
            </div>
        </section>
    )
}
