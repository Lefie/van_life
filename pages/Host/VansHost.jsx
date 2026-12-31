import React, { useEffect, useLayoutEffect, useRef } from "react"
import { Link, useLocation, useNavigate, useOutletContext } from "react-router-dom"
import { isCalm } from "../../ui_components/landing/scroll"
import NoVans from "../../ui_components/host/NoVans"
import PhotoButton from "../../ui_components/host/PhotoButton"
import { vanStatus } from "../../ui_components/host/hostData"
import { dollars } from "../../ui_components/van/dates"
import { Pen, Plus } from "../../ui_components/van/icons"

// The Vans tab: every van this host lists, and a way to add another.
export default function VansHost() {
    const { vans, trips, base, reload } = useOutletContext()
    const add = `${base}/vans/van/new`
    const list = useRef(null)
    const { pathname, state } = useLocation()
    const navigate = useNavigate()

    // A van that was just removed fades out here, then the list loads without it.
    const leaving = state?.removed
    useEffect(() => {
        if (!leaving) return
        const timer = setTimeout(async () => {
            await reload()
            navigate(pathname, { replace: true, state: null })
        }, isCalm() ? 0 : 1000)
        return () => clearTimeout(timer)
    }, [leaving])
    useGlide(list, vans)

    if (vans.length === 0) return <NoVans to={add} />
    return (
        <ul className="set" ref={list}>
            {vans.map(van => (
                <li key={van._id} data-key={van._id} className={van._id === leaving ? "bye" : undefined}>
                    <PhotoButton
                        as={Link}
                        to={`${base}/vans/${van._id}`}
                        photo={van.imageUrl}
                        name={van.name}
                        fact={`${dollars(Number(van.price))}/day`}
                        detail={vanStatus(van, trips)}
                    />
                    <Link className="hrt pen" to={`${base}/vans/${van._id}/setting`} state={{ from: `${base}/vans` }} aria-label={`Edit ${van.name}`} title="Edit"><Pen /></Link>
                </li>
            ))}
            <li className="add" data-key="add"><Link className="plus" to={add}><Plus /><span>List a van</span></Link></li>
        </ul>
    )
}

// Cards that are still there slide from where they were to where they are now.
function useGlide(list, vans) {
    const places = useRef(new Map())
    useLayoutEffect(() => {
        const next = new Map()
        for (const item of list.current?.children ?? []) {
            const { left, top } = item.getBoundingClientRect()
            const at = { left, top: top + window.scrollY }
            const was = places.current.get(item.dataset.key)
            if (was && !isCalm() && (was.left !== at.left || was.top !== at.top)) {
                item.animate([{ transform: `translate(${was.left - at.left}px, ${was.top - at.top}px)` }, { transform: "none" }], { duration: 600, easing: "cubic-bezier(.4,0,.2,1)" })
            }
            next.set(item.dataset.key, at)
        }
        places.current = next
    }, [vans])
}
