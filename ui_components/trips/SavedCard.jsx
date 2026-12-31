import React from "react"
import { Link } from "react-router-dom"
import { typeName } from "../landing/chooseVans"
import { dollars } from "../van/dates"
import { Heart } from "../van/icons"
import { PhotoCard } from "./PhotoCard"

export default function SavedCard({ van, saved, failed, onToggle }) {
    return (
        <>
            <PhotoCard as={Link} to={`/vans/${van._id}`} van={van} fact={`${dollars(van.price)}/day`} detail={typeName(van.type)} />
            <button type="button" className="heart" aria-pressed={saved} aria-label={`Save ${van.name}`} onClick={onToggle}><Heart /></button>
            <p className="slip" role="status">{failed && "That didn’t work. Try again."}</p>
        </>
    )
}
