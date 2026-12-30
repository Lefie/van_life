import React, { useContext, useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { login, registration } from "../apis";
import { UserLoginContext } from "../context/UserLoginContext";
import AccountPage, { Problem } from "../ui_components/account/AccountPage";
import Field from "../ui_components/account/Field";
import useAccountForm from "../ui_components/account/useAccountForm";

// long enough to read that the account was created
const PAUSE = 1500

function explain(err) {
    if (!err.status) return "We couldn’t connect. Check your connection, then try again."
    return err.message || "We couldn’t create your account. Try again in a moment."
}

export default function Registration() {
    const { state } = useLocation()
    const navigate = useNavigate()
    const { handleLogin } = useContext(UserLoginContext)
    // set when a visitor wanted to book a van, so they go back to it
    const trip = state?.trip
    // "List your van" links arrive with host already chosen
    const [isHost, setIsHost] = useState(Boolean(state?.host) && !trip)
    const [problem, setProblem] = useState(null)
    const [submitting, setSubmitting] = useState(false)
    // the new account, once the server has made it
    const [account, setAccount] = useState(null)
    const [loginFailed, setLoginFailed] = useState(false)
    const { errors, submit, clear } = useAccountForm(["name", "email", "password"], send, { isNew: true })

    async function send(values) {
        setProblem(null)
        setSubmitting(true)
        try {
            await registration({ ...values, isHost })
            setAccount(values)
        } catch (err) {
            setProblem(explain(err))
        } finally {
            setSubmitting(false)
        }
    }

    // log the new account in, then open the right page
    useEffect(() => {
        if (!account) return
        let current = true
        const timer = setTimeout(async () => {
            try {
                const data = await login({ email: account.email, password: account.password })
                if (!current) return
                const { name, isHost } = data.user
                handleLogin(data)
                if (trip) navigate(trip.to, { replace: true, state: { trip } })
                else navigate(isHost ? `/host/${name}` : `/${name}`)
            } catch {
                if (current) setLoginFailed(true)
            }
        }, PAUSE)
        return () => {
            current = false
            clearTimeout(timer)
        }
    }, [account])

    if (account) {
        return (
            <AccountPage
                key="done"
                title="Your account is ready"
                lead={loginFailed ? "We couldn’t log you in just now. Log in to carry on." : "Logging you in…"}
                trip={trip}
            >
                {loginFailed && <Link className="btn" to="/login" replace state={trip ? { trip } : undefined}>Log in</Link>}
            </AccountPage>
        )
    }

    const title = trip ? "Sign up to begin your trip" : isHost ? "List your van" : "Create your account"
    const lead = trip
        ? `You’ll come straight back to ${trip.name ?? "the van"} ${trip.start ? "with your dates still picked." : "to pick your dates."}`
        : isHost ? "Create an account, then add your van and set the daily price." : "Save the vans you like and book your next trip."

    return (
        <AccountPage key="form" title={title} lead={lead} trip={trip}>
            <Problem>{problem}</Problem>
            <form className="form" noValidate onSubmit={submit}>
                {!trip && <fieldset className="who">
                    <legend>I want to</legend>
                    <label className="pick">
                        <input type="radio" name="who" checked={!isHost} onChange={() => setIsHost(false)} />
                        <b>Rent a van</b><span>Book trips</span>
                    </label>
                    <label className="pick">
                        <input type="radio" name="who" checked={isHost} onChange={() => setIsHost(true)} />
                        <b>List my van</b><span>Rent it to travelers</span>
                    </label>
                </fieldset>}
                <Field name="name" label="Name" autoComplete="name" error={errors.name} onEdit={clear} />
                <Field name="email" label="Email" type="email" autoComplete="email" error={errors.email} onEdit={clear} />
                <Field name="password" label="Password" type="password" autoComplete="new-password" error={errors.password} onEdit={clear} />
                <button type="submit" className="btn" disabled={submitting}><span className="fresh" key={submitting}>{submitting ? "Creating your account…" : "Create account"}</span></button>
                <p className="other">Already have an account? <Link className="link" to="/login" replace state={trip ? { trip } : undefined}>Log in</Link></p>
            </form>
        </AccountPage>
    )
}
