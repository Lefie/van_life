import React from "react"

const hide = (e) => { e.currentTarget.style.visibility = "hidden" }

// The words sit on the lower part of the photo: a name and a fact, then two details.
export function PhotoCard({ as: Tag = "div", van, name = van?.name, fact, detail, extra, ...rest }) {
    return (
        <Tag className="tcard" {...rest}>
            {van && <img src={van.imageUrl} alt="" onError={hide} />}
            <span className="info">
                <span className="name">{name}</span>
                <span className="fact">{fact}</span>
                <span>{detail}</span>
                <span className="extra">{extra}</span>
            </span>
        </Tag>
    )
}
