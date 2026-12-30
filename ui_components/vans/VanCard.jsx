import React from "react"
import { Link } from "react-router-dom"

export default function VanCard({ van }) {
    return (
        <Link className="vcard" to={`/vans/${van._id}`}>
            <span className="pic">
                <img src={van.imageUrl} alt="" onError={(e) => { e.currentTarget.style.visibility = "hidden" }} />
            </span>
            <span className="cap">
                <span className="name">{van.name}</span>
                <span className="cost">
                    <span className="name">${van.price}</span>
                    <span className="quiet">a day</span>
                </span>
            </span>
        </Link>
    )
}
