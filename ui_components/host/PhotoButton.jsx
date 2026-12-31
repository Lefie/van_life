import React from "react"

const hide = (e) => { e.currentTarget.style.visibility = "hidden" }

// A photo card: a name and a fact, then a line of detail, on the lower part of the photo.
export default function PhotoButton({ as: Tag = "button", photo, name, fact, detail, ...rest }) {
    return (
        <Tag className="ov tap" type={Tag === "button" ? "button" : undefined} {...rest}>
            {photo && <img src={photo} alt="" onError={hide} />}
            <span className="info2">
                <span className="name">{name}</span>
                <span className="r">{fact}</span>
                <span>{detail}</span>
            </span>
        </Tag>
    )
}
