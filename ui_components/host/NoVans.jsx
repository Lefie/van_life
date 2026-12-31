import React from "react"
import { Link } from "react-router-dom"
import { Arrow } from "../landing/icons"
import { ParkedVan } from "../trips/FeltVans"

export default function NoVans({ to }) {
    return (
        <div className="novans tripspage">
            <ParkedVan tab="coming">No vans listed yet</ParkedVan>
            <Link className="btn" to={to}>List a van <Arrow /></Link>
        </div>
    )
}
