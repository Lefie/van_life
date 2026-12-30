import { useState } from "react"

const ASK = {
    name: () => "Enter your name.",
    email: () => "Enter your email.",
    password: isNew => isNew ? "Choose a password." : "Enter your password.",
}

// Checks the fields before anything is sent, and puts the cursor in the first one
// that needs attention. send only runs when every field is fine.
export default function useAccountForm(fields, send, { isNew = false } = {}) {
    const [errors, setErrors] = useState({})

    function submit(e) {
        e.preventDefault()
        const form = e.currentTarget
        const data = new FormData(form)
        const values = Object.fromEntries(fields.map(field => [field, data.get(field) ?? ""]))
        values.email = values.email.trim()

        const found = {}
        for (const field of fields) {
            if (!values[field].trim()) found[field] = ASK[field](isNew)
        }
        if (!found.email && !/^\S+@\S+\.\S+$/.test(values.email)) found.email = "Enter an email like name@example.com."

        setErrors(found)
        const first = fields.find(field => found[field])
        if (first) form.elements[first].focus()
        else send(values)
    }

    const clear = name => setErrors(prev => ({ ...prev, [name]: undefined }))

    return { errors, submit, clear }
}
