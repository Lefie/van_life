import React, { useEffect, useState } from "react"
import { add_to_saved_vans, get_all_vans_saved_by_user, remove_from_saved_vans } from "../../apis"
import { Heart } from "./icons"

export default function SaveButton({ vanId }) {
    // null until we know
    const [saved, setSaved] = useState(null)
    const [failed, setFailed] = useState(false)

    useEffect(() => {
        let current = true
        get_all_vans_saved_by_user()
            .then(list => Array.isArray(list) && list.some(v => v.van_id === vanId))
            .catch(() => false)
            .then(found => { if (current) setSaved(found) })
        return () => { current = false }
    }, [vanId])

    // shows the change right away, and takes it back if it could not be stored
    async function toggle() {
        const next = !saved
        setSaved(next)
        setFailed(false)
        try {
            const res = await (next ? add_to_saved_vans(vanId) : remove_from_saved_vans(vanId))
            if (res?.status >= 400) throw res
        } catch {
            setSaved(!next)
            setFailed(true)
        }
    }

    return (
        <button type="button" className="save" aria-pressed={Boolean(saved)} disabled={saved === null} onClick={toggle}>
            <Heart />
            <span aria-live="polite">{failed ? "Couldn’t save, try again" : saved ? "Saved" : "Save"}</span>
        </button>
    )
}
