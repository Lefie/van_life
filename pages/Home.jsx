import React, { useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, Navigate, useNavigationType } from "react-router-dom";
import { UserLoginContext } from "../context/UserLoginContext";
import { getVans } from "../apis";
import SiteNav from "../ui_components/SiteNav";
import PhotoWall from "../ui_components/landing/PhotoWall";
import ThreeSteps from "../ui_components/landing/ThreeSteps";
import AboutUs from "../ui_components/landing/AboutUs";
import { chooseVans, typeName } from "../ui_components/landing/chooseVans";
import { clamp, isFlat, revealOnEnter, useScrollPaint } from "../ui_components/landing/scroll";
import { Arrow } from "../ui_components/landing/icons";
import forestVan from "../assets/landing/forest-van.jpg";
import lakeDusk from "../assets/landing/lake-dusk.jpg";
import vanAtNight from "../assets/landing/van-at-night.jpg";
import "../design-system/tokens.css";
import "../design-system/components.css";
import "../ui_components/landing/landing.css";

// Only for people who are logged out. Anyone else goes to their own home.
export default function Home() {
    const { loginStatus, home } = useContext(UserLoginContext)
    return loginStatus ? <Navigate to={home} replace /> : <Landing />
}

function Landing() {
    const arrival = useNavigationType()

    const [data, setData] = useState({ status: "loading", groups: [], wall: [] })
    const [attempt, setAttempt] = useState(0)
    const [picked, setPicked] = useState(null)

    const root = useRef(null)
    const stage = useRef(null)
    const photo = useRef(null)
    const owners = useRef(null)

    useEffect(() => {
        let current = true
        async function loadVans() {
            setData(d => ({ ...d, status: "loading" }))
            try {
                const vans = await getVans()
                const chosen = await chooseVans(vans)
                if (current) setData({ status: "ready", ...chosen })
            } catch {
                if (current) setData({ status: "error", groups: [], wall: [] })
            }
        }
        loadVans()
        return () => { current = false }
    }, [attempt])

    // this page is long, so start at the top and leave the next page at its top
    useLayoutEffect(() => {
        if (arrival !== "POP") window.scrollTo(0, 0)
        return () => window.scrollTo(0, 0)
    }, [])

    useScrollPaint(() => {
        const vh = window.innerHeight
        const y = window.scrollY
        const set = (name, value) => root.current.style.setProperty(name, value.toFixed(4))

        const dissolve = isFlat() ? 0 : clamp((y - vh * 0.04) / ((stage.current.offsetHeight - vh) * 0.8))
        set("--q", dissolve)
        set("--b", clamp((y - vh * 0.06) / (vh * 0.36)))
        photo.current.style.pointerEvents = dissolve > 0.55 ? "none" : "auto"
        photo.current.style.visibility = dissolve >= 1 ? "hidden" : "visible"

        // day turns to night as the owner section arrives
        set("--n", clamp((vh * 0.75 - owners.current.getBoundingClientRect().top) / (vh * 0.42)))
        owners.current.querySelectorAll("[data-r]").forEach(revealOnEnter)
    })

    // keyboard: finish the dissolve when something behind the photo gets focus
    function uncover(e) {
        if (isFlat() || !e.target.matches(":focus-visible")) return
        const end = stage.current.offsetHeight - window.innerHeight
        if (window.scrollY < end * 0.8) window.scrollTo(0, end)
    }

    return (
        <div className="vl landing" ref={root}>
            <SiteNav />
            <main>
                <section className="stage" ref={stage}>
                    <div className="pin">
                        <div className="under" onFocus={uncover}>
                            <div className="lead">
                                {!picked && <>
                                    <h1 className="display">You got the travel plans, we got the travel vans.</h1>
                                    <div>
                                        <p className="intro">Add adventure to your life by joining the #vanlife movement. Rent the perfect van to make your perfect road trip.</p>
                                        <Link className="btn" to="/vans">Find your van <Arrow /></Link>
                                    </div>
                                </>}
                                {picked && <>
                                    <div aria-live="polite">
                                        <h2 className="display">{picked.name}</h2>
                                        <p className="heading">{typeName(picked.type)}, ${picked.price}/day</p>
                                    </div>
                                    <div className="actions">
                                        <Link className="btn" to={`/vans/${picked._id}`}>See this van <Arrow /></Link>
                                        <button type="button" className="btn second" onClick={() => setPicked(null)}>Back to all</button>
                                    </div>
                                </>}
                            </div>
                            <PhotoWall status={data.status} vans={data.wall} picked={picked} onPick={setPicked} />
                        </div>
                        <div className="over" ref={photo}>
                            <img src={forestVan} alt="Green van on a sunlit forest road" />
                        </div>
                    </div>
                </section>

                <div className="rest">
                    <ThreeSteps
                        status={data.status}
                        groups={data.groups}
                        onRetry={() => setAttempt(n => n + 1)}
                    />
                    <AboutUs />
                    <section className="own" ref={owners}>
                        <div data-r="owner" className="p dark col">
                            <h2 className="title">Own a van?<br />Share the view.</h2>
                            <div>
                                <p className="intro">Rent it to travelers while it’s parked at home. You set the daily price.</p>
                                <Link className="btn light" to="/register" state={{ host: true }}>List your van <Arrow /></Link>
                            </div>
                        </div>
                        <div data-r="owner" className="vw">
                            <img src={lakeDusk} alt="A lake and snowy mountains at dusk, seen from inside a van" />
                            <img src={vanAtNight} alt="Someone sitting in a lit van under the stars" />
                        </div>
                    </section>
                </div>
            </main>
            <footer className="foot">© 2022 #VANLIFE</footer>
        </div>
    )
}
