import React, { useContext, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { login } from "../apis";
import { UserLoginContext } from "../context/UserLoginContext";
import AccountPage, { Problem } from "../ui_components/account/AccountPage";
import Field from "../ui_components/account/Field";
import useAccountForm from "../ui_components/account/useAccountForm";

function explain(err) {
    if (!err.status) return "We couldn’t connect. Check your connection, then try again."
    if (err.status >= 500) return "We couldn’t log you in. Check your email and password, or try again in a moment."
    return "That email and password don’t match. Check both and try again."
}

export default function Login() {
    const { state } = useLocation()
    const navigate = useNavigate()
    const { handleLogin } = useContext(UserLoginContext)
    const [problem, setProblem] = useState(null)
    const [submitting, setSubmitting] = useState(false)
    const { errors, submit, clear } = useAccountForm(["email", "password"], send)

    // set when a visitor wanted to book a van, so they go back to it
    const trip = state?.trip
    // AuthRequired sends the address of the page that needs an account
    const wasStopped = typeof state === "string"

    async function send(values) {
        setProblem(null)
        setSubmitting(true)
        try {
            const data = await login(values)
            const { name, isHost } = data.user
            handleLogin(data)
            if (trip) navigate(trip.to, { replace: true, state: { trip } })
            else navigate(isHost ? `/host/${name}` : `/${name}`)
        } catch (err) {
            setProblem(explain(err))
        } finally {
            setSubmitting(false)
        }
    }

    const lead = trip
        ? `You’ll come straight back to ${trip.name ?? "the van"} ${trip.start ? "with your dates still picked." : "to pick your dates."}`
        : wasStopped ? "You need to log in to see that page." : "See your trips and saved vans."

    return (
        <AccountPage title={trip ? "Log in to begin your trip" : "Log in"} lead={lead} trip={trip}>
            <Problem>{problem}</Problem>
            <form className="form" noValidate onSubmit={submit}>
                <Field name="email" label="Email" type="email" autoComplete="email" error={errors.email} onEdit={clear} />
                <Field name="password" label="Password" type="password" autoComplete="current-password" error={errors.password} onEdit={clear} />
                <button type="submit" className="btn" disabled={submitting}><span className="fresh" key={submitting}>{submitting ? "Logging in…" : "Log in"}</span></button>
                <p className="other">New to vanlife? <Link className="link" to="/register" replace state={trip ? { trip } : undefined}>Create an account</Link></p>
            </form>
        </AccountPage>
    )
}
