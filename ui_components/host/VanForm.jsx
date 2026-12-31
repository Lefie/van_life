import React, { useEffect, useRef, useState } from "react"
import { typeName } from "../landing/chooseVans"
import { Warning } from "../van/icons"

const TYPES = [["simple", "Just the basics"], ["rugged", "For rougher roads"], ["luxury", "A few more comforts"]]
const BLANK = { name: "", description: "", price: "", imageUrl: "", type: "" }
// in the order they stand on the page
const ORDER = ["name", "description", "price", "imageUrl", "type"]

const isPrice = (text) => /^\d{1,5}$/.test(text.trim()) && Number(text) > 0
const isLink = (text) => /^https?:\/\/\S+$/.test(text.trim())

function check(form) {
    const errors = {}
    if (!form.name.trim()) errors.name = "Give your van a name."
    if (!form.description.trim()) errors.description = "Tell travelers a little about it."
    if (!isPrice(form.price)) errors.price = "Enter a whole number, such as 60."
    if (!isLink(form.imageUrl)) errors.imageUrl = "Paste a full link that starts with https://"
    if (!form.type) errors.type = "Choose a type."
    return errors
}

const opens = (link) => new Promise(resolve => {
    const photo = new Image()
    photo.onload = () => resolve(true)
    photo.onerror = () => resolve(false)
    photo.src = link
})

// Adding and editing a van are the same form. onSave gets the finished van and may
// throw; onCancel leaves without saving.
export default function VanForm({ van, title, saveWord, onSave, onCancel }) {
    const [form, setForm] = useState(() => van
        ? { name: van.name ?? "", description: van.description ?? "", price: String(van.price ?? ""), imageUrl: van.imageUrl ?? "", type: van.type ?? "" }
        : BLANK)
    const [errors, setErrors] = useState({})
    const [busy, setBusy] = useState(false)
    const [failed, setFailed] = useState(false)
    const formEl = useRef(null)

    const edit = (key) => (e) => {
        const { value } = e.target
        setForm(now => ({ ...now, [key]: value }))
        setErrors(now => ({ ...now, [key]: undefined }))
    }

    function complain(found) {
        setErrors(found)
        const first = ORDER.find(key => found[key])
        setTimeout(() => formEl.current?.querySelector(`[name=${first}]`)?.focus(), 30)
    }

    async function save(e) {
        e.preventDefault()
        if (busy) return
        setFailed(false)
        const found = check(form)
        if (Object.keys(found).length > 0) return complain(found)

        setBusy(true)
        const link = form.imageUrl.trim()
        // a photo that is already on the van isn't looked at again
        if (link !== van?.imageUrl && !await opens(link)) {
            setBusy(false)
            return complain({ imageUrl: "We couldn’t open a photo at that link." })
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
        id: key, name: key, className: "in", value: form[key], onChange: edit(key),
        "aria-invalid": Boolean(errors[key]), "aria-describedby": errors[key] ? `${key}-error` : undefined,
    })
    const wrap = (key) => `field ${errors[key] ? "bad" : ""}`
    const error = (key) => errors[key] && <small id={`${key}-error`} role="alert">{errors[key]}</small>

    return (
        <div className="fgrid">
            <div>
                <h1 className="title" tabIndex={-1}>{title}</h1>
                <form noValidate onSubmit={save} ref={formEl}>
                    <div className={wrap("name")}><label htmlFor="name">Name</label><input type="text" autoComplete="off" {...field("name")} />{error("name")}</div>
                    <div className={wrap("description")}><label htmlFor="description">Description</label><textarea rows={4} {...field("description")} />{error("description")}</div>
                    <div className={wrap("price")}><label htmlFor="price">Price/day</label><div className="usd"><input type="text" inputMode="numeric" autoComplete="off" maxLength={5} {...field("price")} /></div>{error("price")}</div>
                    <div className={wrap("imageUrl")}><label htmlFor="imageUrl">Photo link</label><input type="text" inputMode="url" autoComplete="off" {...field("imageUrl")} />{error("imageUrl")}</div>
                    <fieldset className={`kinds ${errors.type ? "bad" : ""}`} aria-describedby={errors.type ? "type-error" : undefined}>
                        <legend>Type</legend>
                        <div className="opts">
                            {TYPES.map(([type, about]) => (
                                <label key={type}>
                                    <input type="radio" name="type" value={type} checked={form.type === type} onChange={edit("type")} />
                                    <b>{typeName(type)}</b>
                                    <span>{about}</span>
                                </label>
                            ))}
                        </div>
                        {error("type")}
                    </fieldset>
                    {failed && <div className="msg no" role="alert"><Warning /><span>That didn’t save. Please try again.</span></div>}
                    <div className="fbtn">
                        <button type="submit" className="btn" disabled={busy}>{busy ? "Saving…" : saveWord}</button>
                        <button type="button" className="lite" disabled={busy} onClick={onCancel}>Cancel</button>
                    </div>
                </form>
            </div>
            <Preview form={form} />
        </div>
    )
}

// The card travelers will see, filled in while the host types.
function Preview({ form }) {
    const link = form.imageUrl.trim()
    const [photo, setPhoto] = useState(null)

    useEffect(() => {
        let current = true
        setPhoto(null)
        // wait for a pause in the typing before fetching anything
        const timer = setTimeout(async () => {
            if (isLink(link) && await opens(link) && current) setPhoto(link)
        }, 300)
        return () => { current = false; clearTimeout(timer) }
    }, [link])

    return (
        <aside className="look">
            <h2 className="lab">What travelers see</h2>
            <div className={`ov ${photo ? "" : "wait"}`}>
                {photo ? <img src={photo} alt="" /> : <div className="nopic">Your photo shows here</div>}
                <span className="info2">
                    <span className="name">{form.name.trim() || "Your van’s name"}</span>
                    <span className="r">{isPrice(form.price) && `$${Number(form.price)}/day`}</span>
                    <span>{form.type && typeName(form.type)}</span>
                </span>
            </div>
        </aside>
    )
}
