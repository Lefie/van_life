import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import SiteNav from "../ui_components/SiteNav";
import KeepSpot from "../ui_components/vans/KeepSpot";
import Shelf from "../ui_components/vans/Shelf";
import SortMenu from "../ui_components/vans/SortMenu";
import VanCard from "../ui_components/vans/VanCard";
import { byPrice, lowestPrice } from "../ui_components/vans/listing";
import { lastVans, loadVans } from "../ui_components/vans/vanStore";
import { TYPES, typeName } from "../ui_components/landing/chooseVans";
import { Arrow } from "../ui_components/landing/icons";
import { isCalm } from "../ui_components/landing/scroll";
import "../design-system/tokens.css";
import "../design-system/components.css";
import "../ui_components/vans/vans.css";

const count = (n) => `${n} ${n === 1 ? "van" : "vans"}`

export default function Vans() {
    const [vans, setVans] = useState(() => lastVans() ?? [])
    const [status, setStatus] = useState(() => lastVans() ? "ready" : "loading")
    const [attempt, setAttempt] = useState(0)
    const [searchParams, setSearchParams] = useSearchParams()

    const asked = searchParams.get("type")
    const type = TYPES.includes(asked) ? asked : null
    const highFirst = searchParams.get("sort") === "high"

    useEffect(() => {
        let current = true
        async function loadAllVans() {
            if (!lastVans()) setStatus("loading")
            try {
                const res = await loadVans()
                if (current) {
                    setVans(res)
                    setStatus("ready")
                }
            } catch {
                if (current && !lastVans()) setStatus("error")
            }
        }
        loadAllVans()
        return () => { current = false }
    }, [attempt])

    // after opening another view, keyboard and screen reader users start at its headline
    const headline = useRef(null)
    const lastType = useRef(type)
    useEffect(() => {
        if (lastType.current === type) return
        lastType.current = type
        headline.current?.focus({ preventScroll: true })
    }, [type])

    // the vans fade in once they have loaded
    const content = useRef(null)
    const lastStatus = useRef(status)
    useLayoutEffect(() => {
        const wasLoading = lastStatus.current === "loading"
        lastStatus.current = status
        if (!wasLoading || status !== "ready" || isCalm()) return
        content.current.querySelectorAll(".shelf, .all, .others").forEach(el =>
            el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450, easing: "ease-out" }))
    }, [status])

    // the vans fade into their new order
    const grid = useRef(null)
    const lastView = useRef({ type, highFirst })
    useLayoutEffect(() => {
        const last = lastView.current
        lastView.current = { type, highFirst }
        if (last.type !== type || last.highFirst === highFirst || isCalm()) return
        grid.current?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450, easing: "ease-out" })
    }, [type, highFirst])

    function sortBy(order) {
        setSearchParams(prev => {
            if (order === "high") prev.set("sort", "high")
            else prev.delete("sort")
            return prev
        }, { replace: true })
    }

    const ofType = (t) => vans.filter(v => v.type === t)
    const shown = type ? ofType(type) : vans
    const ready = status === "ready"

    const summary = ready && shown.length > 0 &&
        `${count(shown.length)}, from $${lowestPrice(shown)} a day.${type ? "" : " All recertified before each trip."}`

    return (
        <div className="vl page vanlist">
            <SiteNav />
            <main ref={content}>
                <div className={`head ${type ? "cat" : ""}`}>
                    <div>
                        {type && <Link className="link toall" to="/vans" state={{ back: true }}><Arrow />All vans</Link>}
                        <h1 className="display" ref={headline} tabIndex={-1}>{type ? typeName(type) : "Our vans"}</h1>
                        {status !== "error" && <p role="status">
                            {status === "loading" && "Loading the vans…"}
                            {summary}
                            {ready && shown.length === 0 && (type ? `There are no ${type} vans right now.` : "There are no vans right now.")}
                        </p>}
                    </div>
                    {type && ready && shown.length > 1 &&
                        <SortMenu value={highFirst ? "high" : "low"} onChange={sortBy} />}
                </div>

                {status === "loading" && <div className="all" aria-hidden="true">
                    {[1, 2, 3, 4].map(n => <span key={n} className="pic" />)}
                </div>}

                {status === "error" && <div className="p mist sorry" role="alert">
                    <h2 className="heading">We couldn’t load the vans.</h2>
                    <p>Check your connection, then try again.</p>
                    <button type="button" className="btn" onClick={() => setAttempt(n => n + 1)}>Try again</button>
                </div>}

                {ready && <KeepSpot key={type ?? "all"} name={type ?? "all"}>
                    {!type && TYPES.map(t => ofType(t).length > 0 && <Shelf key={t} type={t} vans={ofType(t)} />)}
                    {type && <>
                        <div className="all" ref={grid}>
                            {byPrice(shown, highFirst).map(van =>
                                <VanCard key={van._id} van={van} />)}
                        </div>
                        <nav className="others" aria-label="Other van types">
                            {TYPES.filter(t => t !== type && ofType(t).length > 0).map(t =>
                                <Link key={t} className="p mist" to={`/vans?type=${t}${highFirst ? "&sort=high" : ""}`}>
                                    <span>
                                        <span className="heading">{typeName(t)}</span>
                                        <span>{count(ofType(t).length)}</span>
                                    </span>
                                    <Arrow />
                                </Link>)}
                        </nav>
                    </>}
                </KeepSpot>}
            </main>
            <footer className="foot">© 2022 #VANLIFE</footer>
        </div>
    )
}
