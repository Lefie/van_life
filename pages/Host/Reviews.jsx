import React, { useState } from "react"
import { useOutletContext } from "react-router-dom"
import NoVans from "../../ui_components/host/NoVans"
import Stars from "../../ui_components/host/Stars"
import { count } from "../../ui_components/host/hostData"
import { SAMPLE_REVIEWS as reviews } from "../../ui_components/host/sampleData"

const average = (reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1)

// Sample reviews for now. Pressing a row of the rating shows only those.
export default function Reviews() {
    const { vans, base } = useOutletContext()
    const [only, setOnly] = useState(null)
    if (vans.length === 0) return <NoVans to={`${base}/vans/van/new`} />

    return (
        <div className="wrap rgrid">
            <section className="pn" aria-label="Your rating">
                <div className="score">
                    <p className="huge">{average}</p>
                    <div><Stars rating={average} size={24} /><p>{count(reviews.length, "review")}</p></div>
                </div>
                <div className="dist">
                    {[5, 4, 3, 2, 1].map(rating => {
                        const total = reviews.filter(review => review.rating === rating).length
                        return (
                            <button key={rating} type="button" aria-pressed={only === rating} aria-label={`${count(rating, "star")}, ${count(total, "review")}`} disabled={total === 0} onClick={() => setOnly(only === rating ? null : rating)}>
                                <span>{count(rating, "star")}</span>
                                <span className="tr"><i style={{ width: `${100 * total / reviews.length}%` }} /></span>
                                <span className="n">{total}</span>
                            </button>
                        )
                    })}
                </div>
                {only && <button type="button" className="link" onClick={() => setOnly(null)}>Show all reviews</button>}
            </section>
            <div>
                {reviews.filter(review => !only || review.rating === only).map(review => (
                    <article className="rev" key={review.id}>
                        <div className="who">
                            <h3 className="name">{review.name}</h3>
                            <span className="quiet">{review.date.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</span>
                            <Stars rating={review.rating} size={18} />
                        </div>
                        <p className="t">{review.text}</p>
                    </article>
                ))}
            </div>
        </div>
    )
}
