import React from "react"
import { dayCount, shortRange } from "../van/dates"
import { PhotoCard } from "./PhotoCard"

export default function TripCard({ trip, fact, onOpen }) {
    const words = { fact, detail: shortRange(trip.first, trip.last), extra: dayCount(trip.days) }

    // nothing to open when the van is gone, but the trip still counts
    if (!trip.van) return <PhotoCard name={trip.name ?? "Van no longer listed"} {...words} />
    return <PhotoCard as="button" type="button" aria-haspopup="dialog" van={trip.van} onClick={() => onOpen(trip)} {...words} />
}
