import React from "react"
import BackLink from "./BackLink"

export default function VanMissing({ to }) {
    return (
        <div className="fade sub">
            <BackLink to={to} />
            <h1 className="heading">We couldn’t find this van.</h1>
            <p>It may no longer be listed.</p>
        </div>
    )
}
