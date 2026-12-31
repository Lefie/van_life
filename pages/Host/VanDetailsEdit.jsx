import React, { useEffect } from "react"
import { useLocation, useNavigate, useOutletContext, useParams } from "react-router-dom"
import { editVanByHost } from "../../apis"
import BackLink from "../../ui_components/host/BackLink"
import VanForm from "../../ui_components/host/VanForm"
import VanMissing from "../../ui_components/host/VanMissing"

export default function VanDetailsEdit() {
    const { id } = useParams()
    const { vans, base, reload, say } = useOutletContext()
    const navigate = useNavigate()
    const page = `${base}/vans/${id}`
    // back to where Edit was pressed: the list of vans, or this van's page
    const from = useLocation().state?.from ?? page
    useEffect(() => { window.scrollTo(0, 0) }, [])

    const van = vans.find(item => item._id === id)
    if (!van) return <VanMissing to={`${base}/vans`} />

    async function save(changes) {
        await editVanByHost(changes, id)
        await reload()
        say("Your changes are saved.", page)
        navigate(page, { replace: true })
    }

    return (
        <div className="fade sub">
            <BackLink to={from} />
            <VanForm van={van} title="Edit your van" saveWord="Save changes" onSave={save} onCancel={() => navigate(from)} />
        </div>
    )
}
