import React, { useContext } from "react"
import { Link } from "react-router-dom"
import { UserLoginContext } from "../context/UserLoginContext"
import SiteNav from "../ui_components/SiteNav"
import { Arrow } from "../ui_components/landing/icons"
import "../design-system/tokens.css"
import "../design-system/components.css"
import "../ui_components/vans/vans.css"

export default function NotFound() {
    const { home } = useContext(UserLoginContext)
    return (
        <div className="vl page vanlist">
            <SiteNav />
            <main>
                <div className="head lost">
                    <h1 className="display">Page not found</h1>
                    <Link className="btn" to={home}>Go home <Arrow /></Link>
                </div>
            </main>
            <footer className="foot">© 2022 #VANLIFE</footer>
        </div>
    )
}
