import React, { useCallback, useContext, useEffect, useState } from "react"
import { Navigate, Outlet, useLocation, useNavigate, useParams } from "react-router-dom"
import { UserLoginContext } from "../../context/UserLoginContext"
import SiteNav from "../../ui_components/SiteNav"
import { loadHost } from "../../ui_components/host/hostData"
import { DrivingVan } from "../../ui_components/trips/FeltVans"
import "../../design-system/tokens.css"
import "../../design-system/components.css"
import "../../ui_components/trips/trips.css"
import "../../ui_components/host/host.css"

// a quick load shows no van at all
const PATIENCE = 400

// The frame around every host page. It loads the host's vans and trips once, so
// moving between pages is instant, and hands them to the page through the outlet.
export default function HostLayout() {
    const { isHost, home, logout } = useContext(UserLoginContext)
    const { username } = useParams()
    const { pathname } = useLocation()
    const navigate = useNavigate()
    const [state, setState] = useState({ data: null, failed: false })
    const [slow, setSlow] = useState(false)

    const reload = useCallback(async () => {
        try {
            const data = await loadHost()
            setState({ data, failed: false })
        } catch (problem) {
            if (problem?.status === 401) {
                logout(false)
                navigate("/login", { replace: true, state: pathname })
                return
            }
            console.error(problem)
            setState(now => ({ ...now, failed: true }))
        }
    }, [pathname])

    useEffect(() => {
        if (!isHost) return
        reload()
        const timer = setTimeout(() => setSlow(true), PATIENCE)
        return () => clearTimeout(timer)
    }, [])

    // A message for one page. It goes away when someone leaves that page.
    const [note, setNote] = useState(null)
    useEffect(() => { setNote(now => now?.at === pathname ? now : null) }, [pathname])
    const say = (text, at = pathname) => setNote({ text, at })

    if (!isHost) return <Navigate to={home} replace />

    const { data, failed } = state
    return (
        <div className="vl page hostpage">
            <SiteNav />
            <main>
                {data
                    ? <Outlet context={{ ...data, base: `/host/${username}`, reload, say, note: note?.at === pathname ? note.text : null, hush: () => setNote(null) }} />
                    : failed
                        ? <div className="p mist sorry" role="alert">
                            <h1 className="heading">We couldn’t load your vans.</h1>
                            <p>Check your connection, then try again.</p>
                            <button type="button" className="btn" onClick={() => { setState({ data: null, failed: false }); reload() }}>Try again</button>
                        </div>
                        : slow && <div className="tripspage hostwait"><DrivingVan>Loading your vans</DrivingVan></div>}
            </main>
            <footer className="foot">© 2022 #VANLIFE</footer>
        </div>
    )
}
