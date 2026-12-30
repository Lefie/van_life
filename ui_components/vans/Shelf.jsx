import React, { useRef } from "react"
import { Link } from "react-router-dom"
import VanCard from "./VanCard"
import { Arrow } from "../landing/icons"
import { typeName } from "../landing/chooseVans"
import { isCalm } from "../landing/scroll"
import { lowestPrice, pickForShelf } from "./listing"

const ABOUT = {
    simple: "Just what you need.",
    rugged: "For rougher roads.",
    luxury: "A little more comfort.",
}

export default function Shelf({ type, vans }) {
    const strip = useRef(null)

    // two vans further, or back to the first one from the end
    function showMore() {
        const el = strip.current
        const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4
        const step = el.children[1] ? el.children[1].offsetLeft - el.children[0].offsetLeft : el.clientWidth
        el.scrollTo({ left: atEnd ? 0 : el.scrollLeft + step * 2, behavior: isCalm() ? "auto" : "smooth" })
    }

    return (
        <section className="shelf" aria-labelledby={`shelf-${type}`}>
            <div className="p mist label">
                <div>
                    <h2 className="title" id={`shelf-${type}`}>{typeName(type)}</h2>
                    <p>{ABOUT[type]} From ${lowestPrice(vans)} a day.</p>
                </div>
                <div className="actions">
                    <Link className="btn second sm" to={`/vans?type=${type}`} aria-label={`See all ${vans.length} ${type} vans`}>See all {vans.length}</Link>
                    <button type="button" className="more" aria-label={`Show more ${type} vans`} onClick={showMore}><Arrow /></button>
                </div>
            </div>
            <div className="strip" ref={strip}>
                {pickForShelf(vans).map(van => <VanCard key={van._id} van={van} />)}
            </div>
        </section>
    )
}
