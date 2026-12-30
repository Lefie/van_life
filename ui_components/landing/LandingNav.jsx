import React, { useContext } from "react"
import { Link } from "react-router-dom"
import { UserLoginContext } from "../../context/UserLoginContext"

export default function LandingNav() {
    const { loginStatus, isHost, username, logout } = useContext(UserLoginContext)

    return (
        <header className="top">
            <div className="nav">
                <Link className="logo" to="/" onClick={() => window.scrollTo(0, 0)}>vanlife</Link>
                <nav aria-label="Main">
                    {loginStatus && <Link to={isHost ? `/host/${username}` : `/${username}`}>Dash</Link>}
                    <Link to="/vans">Vans</Link>
                    {loginStatus
                        ? <button type="button" onClick={logout}>Log out</button>
                        : <Link to="/login">Log in</Link>}
                </nav>
            </div>
        </header>
    )
}
