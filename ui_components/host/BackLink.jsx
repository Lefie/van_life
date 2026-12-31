import React from "react"
import { Link } from "react-router-dom"
import { ArrowBack } from "../van/icons"

export default function BackLink({ to }) {
    return <Link className="goback" to={to}><ArrowBack /> Back</Link>
}
