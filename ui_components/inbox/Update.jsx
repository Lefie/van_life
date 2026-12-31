import React from "react"
import { Link } from "react-router-dom"
import { Close } from "../van/icons"
import { dayWord, wordsFor } from "./updateWords"

// One thing that happened, until someone closes it. fresh puts a dot on it.
export default function Update({ update, home, fresh, leaving, onClose }) {
    const { title, body, refund, link } = wordsFor(update, home)
    return (
        <div className={`req ${leaving ? "out" : ""}`}>
            <div>
                <article className="ml">
                    <span className="th">{update.image && <img src={update.image} alt="" onError={(e) => { e.currentTarget.style.visibility = "hidden" }} />}</span>
                    <div>
                        <h3 className={fresh ? "name new" : "name"}>{title}</h3>
                        <p>{body}</p>
                        {refund && <p className="rf"><strong>{refund} refund</strong></p>}
                        <span className="quiet dt">{dayWord(update.created_at)}</span>
                        {link && <div><Link className="link" to={link.to}>{link.label}</Link></div>}
                    </div>
                    <div className="rt"><button type="button" className="shutx" aria-label={`Close: ${title}`} title="Close" onClick={onClose}><Close /></button></div>
                </article>
            </div>
        </div>
    )
}
