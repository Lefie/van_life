import React, { useEffect, useRef, useState } from "react"
import { typeName } from "../landing/chooseVans"
import { Arrow } from "../landing/icons"
import { Camera, Warning } from "../van/icons"
import "./vanForm.css"

const TYPES = ["simple", "rugged", "luxury"]
const BLANK = { name: "", description: "", price: "", imageUrl: "", type: "" }
// in the order they stand on the page
const ORDER = ["imageUrl", "name", "price", "type", "description"]
const BAD_LINK = "Paste a full link that starts with https://"
const NO_PHOTO_THERE = "We couldn’t open a photo at that link."

const isPrice = (text) => /^\d{1,5}$/.test(text.trim()) && Number(text) > 0
const isLink = (text) => /^https?:\/\/\S+$/.test(text.trim())

function check(form) {
    const errors = {}
    if (!form.imageUrl.trim()) errors.imageUrl = "Add a photo of your van."
    else if (!isLink(form.imageUrl)) errors.imageUrl = BAD_LINK
    if (!form.name.trim()) errors.name = "Give your van a name."
    if (!isPrice(form.price)) errors.price = "Use a whole number."
    if (!form.type) errors.type = "Choose a type."
    if (!form.description.trim()) errors.description = "Tell travelers a little about it."
    return errors
}

const opens = (link) => new Promise(resolve => {
    const photo = new Image()
    photo.onload = () => resolve(true)
    photo.onerror = () => resolve(false)
    photo.src = link
})

// Adding and editing a van are the same page: the van itself, filled in on the spot.
// The name, price and type show on the photo while the host types. onSave gets the
// finished van and may throw.
export default function VanForm({ van, title, saveWord, onSave }) {
    const [form, setForm] = useState(() => van
        ? { name: van.name ?? "", description: van.description ?? "", price: String(van.price ?? ""), imageUrl: van.imageUrl ?? "", type: van.type ?? "" }
        : BLANK)
    const [errors, setErrors] = useState({})
    const [busy, setBusy] = useState(false)
    const [failed, setFailed] = useState(false)
    const [linkOpen, setLinkOpen] = useState(false)
    const formEl = useRef(null)
    const link = form.imageUrl.trim()
    const [photo, losePhoto] = usePhoto(link, van?.imageUrl)
    // the link to go back to when someone leaves the link box without adding
    const before = useRef("")

    const put = (key, value) => {
        setForm(now => ({ ...now, [key]: value }))
        setErrors(now => ({ ...now, [key]: undefined }))
    }
    const edit = (key) => (e) => put(key, e.target.value)
    const focus = (selector) => setTimeout(() => formEl.current?.querySelector(selector)?.focus(), 30)

    function complain(found) {
        setErrors(found)
        const first = ORDER.find(key => found[key])
        // a link that needs fixing has to be in view
        const showLink = linkOpen || Boolean(found.imageUrl && link)
        setLinkOpen(showLink)
        focus(first === "imageUrl" && !showLink ? ".addphoto" : `[name=${first}]`)
    }

    function openLink() {
        before.current = form.imageUrl
        setErrors(now => ({ ...now, imageUrl: undefined }))
        setLinkOpen(true)
        focus("[name=imageUrl]")
    }

    function closeLink() {
        setLinkOpen(false)
        focus(".addphoto, .changephoto")
    }

    async function addLink() {
        const wrong = !isLink(link) ? BAD_LINK : link !== photo && !await opens(link) ? NO_PHOTO_THERE : null
        if (!wrong) return closeLink()
        setErrors(now => ({ ...now, imageUrl: wrong }))
        focus("[name=imageUrl]")
    }

    function linkKeys(e) {
        if (e.key === "Enter") {
            e.preventDefault()
            addLink()
        }
        if (e.key === "Escape") {
            put("imageUrl", before.current)
            closeLink()
        }
    }

    async function save(e) {
        e.preventDefault()
        if (busy) return
        setFailed(false)
        const found = check(form)
        if (Object.keys(found).length > 0) return complain(found)

        setBusy(true)
        // a photo that is already on the van isn't looked at again
        if (link !== van?.imageUrl && !await opens(link)) {
            setBusy(false)
            return complain({ imageUrl: NO_PHOTO_THERE })
        }
        try {
            await onSave({ name: form.name.trim(), description: form.description.trim(), price: Number(form.price), imageUrl: link, type: form.type })
        } catch (problem) {
            console.error(problem)
            setFailed(true)
            setBusy(false)
        }
    }

    const field = (key) => ({
        id: key, name: key, value: form[key], onChange: edit(key),
        "aria-invalid": Boolean(errors[key]), "aria-describedby": errors[key] ? `${key}-error` : undefined,
    })
    const wrap = (key) => errors[key] ? "bad" : ""
    const error = (key) => errors[key] && <small id={`${key}-error`} role="alert">{errors[key]}</small>
    const price = isPrice(form.price) && `$${Number(form.price)}/day`

    return (
        <form className="vanform" noValidate onSubmit={save} ref={formEl}>
            <h1 className="unseen" tabIndex={-1}>{title}</h1>

            <div className={`shot ${photo ? "" : "empty"}`}>
                {photo && <img src={photo} key={photo} alt="Your van" onError={losePhoto} />}
                {!photo && !linkOpen && (
                    <button type="button" className="addphoto" onClick={openLink} aria-describedby={errors.imageUrl ? "imageUrl-error" : undefined}>
                        <Camera />
                        <span>Add a photo</span>
                    </button>
                )}
                {photo && !linkOpen && <button type="button" className="changephoto" onClick={openLink}>Change photo</button>}
                {linkOpen
                    ? <div className={`linkbox ${wrap("imageUrl")}`}>
                        <label htmlFor="imageUrl">Photo link</label>
                        <div>
                            <input type="text" inputMode="url" autoComplete="off" className="in" onKeyDown={linkKeys} {...field("imageUrl")} />
                            <button type="button" className="btn" onClick={addLink}>Add</button>
                        </div>
                        {error("imageUrl")}
                    </div>
                    : error("imageUrl")}
                {(form.name.trim() || price || form.type) && (
                    <div className="onphoto" aria-hidden="true">
                        <span className="name">{form.name.trim()}</span>
                        <span className="r">
                            <span>{price}</span>
                            <span>{form.type && typeName(form.type)}</span>
                        </span>
                    </div>
                )}
            </div>

            <div className="about">
                <div className={wrap("name")}>
                    <label htmlFor="name">Name</label>
                    <input type="text" autoComplete="off" placeholder="Name your van" className="line big" {...field("name")} />
                    {error("name")}
                </div>
                <div className="pair">
                    <div className={wrap("price")}>
                        <label htmlFor="price">Price</label>
                        <div className="perday">
                            <span aria-hidden="true">$</span>
                            <input type="text" inputMode="numeric" autoComplete="off" maxLength={5} placeholder="0" className="line" {...field("price")} />
                            <span>/day</span>
                        </div>
                        {error("price")}
                    </div>
                    <fieldset className={wrap("type")} aria-describedby={errors.type ? "type-error" : undefined}>
                        <legend>Type</legend>
                        <div className="types">
                            {TYPES.map(type => (
                                <label key={type}>
                                    <input type="radio" name="type" value={type} checked={form.type === type} onChange={edit("type")} />
                                    <span>{typeName(type)}</span>
                                </label>
                            ))}
                        </div>
                        {error("type")}
                    </fieldset>
                </div>
                <div className={wrap("description")}>
                    <label htmlFor="description">Description</label>
                    <textarea rows={3} placeholder="What makes it a good trip?" className="line" {...field("description")} />
                    {error("description")}
                </div>
                {failed && <div className="msg no" role="alert"><Warning /><span>That didn’t save. Please try again.</span></div>}
                <button type="submit" className="btn" disabled={busy}>{busy ? "Saving…" : saveWord}{!busy && <Arrow />}</button>
            </div>
        </form>
    )
}

// The photo at a link, once it has opened. A van's own photo shows right away.
function usePhoto(link, own) {
    const [photo, setPhoto] = useState(own || null)

    useEffect(() => {
        if (link === photo) return
        let current = true
        setPhoto(null)
        // wait for a pause in the typing before fetching anything
        const timer = setTimeout(async () => {
            if (isLink(link) && await opens(link) && current) setPhoto(link)
        }, 300)
        return () => { current = false; clearTimeout(timer) }
    }, [link])

    return [photo, () => setPhoto(null)]
}
