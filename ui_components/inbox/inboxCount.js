import { useContext, useEffect, useState } from "react"
import { useLocation } from "react-router-dom"
import { get_inbox_count } from "../../apis"
import { UserLoginContext } from "../../context/UserLoginContext"

// The number next to Inbox in the menu. It is asked for again on every page, and
// the inbox itself calls refreshInboxCount() when something in it changes.
const CHANGED = "inboxchange"
let last = { who: null, count: 0 }

export const refreshInboxCount = () => window.dispatchEvent(new Event(CHANGED))

export function useInboxCount() {
    const { loginStatus, username } = useContext(UserLoginContext)
    const { pathname } = useLocation()
    // each page has its own menu, so start from what the last one showed
    const [count, setCount] = useState(last.who === username ? last.count : 0)

    useEffect(() => {
        if (!loginStatus) return
        let current = true
        const ask = () => get_inbox_count()
            .then(found => {
                last = { who: username, count: found }
                if (current) setCount(found)
            })
            // the menu works fine without the number
            .catch(() => {})
        ask()
        window.addEventListener(CHANGED, ask)
        return () => {
            current = false
            window.removeEventListener(CHANGED, ask)
        }
    }, [loginStatus, username, pathname])

    return loginStatus ? count : 0
}
