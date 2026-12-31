import React, { startTransition, useLayoutEffect, useRef, useState } from "react"
import { flushSync } from "react-dom"
import { Router, UNSAFE_createBrowserHistory as createBrowserHistory } from "react-router-dom"
import { withoutTab } from "./trips/tabs"

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches

// Sorting and the Trips tabs stay on the same screen. Another address or van type is a new one.
const screenOf = ({ pathname, search }) =>
    withoutTab(pathname).replace(/(.)\/$/, "$1") + "?" + (new URLSearchParams(search).get("type") ?? "")

// Works like BrowserRouter, and cross-fades from one screen to the next.
// The length of the fade is set in index.css.
export default function SmoothRouter({ children }) {
    const [history] = useState(() => createBrowserHistory({ window, v5Compat: true }))
    const [state, setState] = useState({ action: history.action, location: history.location })
    const latest = useRef(state)

    useLayoutEffect(() => history.listen(({ action, location }) => {
        const from = latest.current.location
        latest.current = { action, location }
        // some browsers animate the back swipe themselves
        const alreadyAnimated = window.event?.hasUAVisualTransition

        if (!document.startViewTransition || document.hidden || calm() || alreadyAnimated || screenOf(from) === screenOf(location)) {
            startTransition(() => setState(latest.current))
            return
        }
        const show = () => flushSync(() => setState(latest.current))
        const fade = document.startViewTransition(() => {
            clearTimeout(limit)
            show()
        })
        // never let the fade hold up the page itself
        const limit = setTimeout(() => {
            fade.skipTransition()
            show()
        }, 250)
        // a quick second click skips the first fade, which is fine
        fade.ready.catch(() => {})
        fade.finished.catch(() => {})
    }), [history])

    return (
        <Router location={state.location} navigationType={state.action} navigator={history}>
            {children}
        </Router>
    )
}
