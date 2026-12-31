import React, { useEffect } from "react"
import { useNavigate, useOutletContext } from "react-router-dom"
import { createVanByHost } from "../../apis"
import BackLink from "../../ui_components/host/BackLink"
import VanForm from "../../ui_components/host/VanForm"

export default function VanRegister() {
    const { base, reload, say } = useOutletContext()
    const navigate = useNavigate()
    const list = `${base}/vans`
    useEffect(() => { window.scrollTo(0, 0) }, [])

    async function save(van) {
        const { van: listed } = await createVanByHost(van)
        await reload()
        const page = `${list}/${listed._id}`
        say(`${listed.name} is listed.`, page)
        navigate(page, { replace: true })
    }

    return (
        <div className="fade sub">
            <BackLink to={list} />
            <VanForm title="List a van" saveWord="List this van" onSave={save} onCancel={() => navigate(list)} />
        </div>
    )
}
