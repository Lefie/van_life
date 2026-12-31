import React from "react"

const STAR = "M12 2.800l2.800 5.900 6.400.800-4.700 4.500 1.200 6.400L12 17.300l-5.700 3.100 1.200-6.400L2.800 9.500l6.400-.800z"

export default function Stars({ rating, size = 20 }) {
    return (
        <span className="stars" role="img" aria-label={`${rating} out of 5`}>
            {[1, 2, 3, 4, 5].map(i => (
                <svg key={i} width={size} height={size} viewBox="0 0 24 24" className={i <= Math.round(rating) ? "on" : ""} strokeWidth="1.2" strokeLinejoin="round" aria-hidden="true"><path d={STAR} /></svg>
            ))}
        </span>
    )
}
