// Stand-ins for the Income and Reviews tabs until the app takes payments and reviews.
import { today } from "../van/dates"

// [last day, counted from today; which of the host's vans; days; traveler]
const FINISHED = [
    [-6, 2, 9, "Elliot"], [-19, 1, 5, "Sandy"], [-27, 0, 6, "Priya"], [-48, 2, 3, "Dana"], [-71, 0, 5, "Jelly"],
    [-88, 1, 7, "Sandy"], [-112, 0, 8, "Neil"], [-128, 2, 10, "Tomas"], [-141, 1, 4, "Aisha"], [-160, 0, 7, "Marcus"],
    [-175, 2, 6, "Lena"], [-203, 1, 5, "Sandy"], [-238, 0, 3, "Kofi"], [-270, 2, 4, "Dana"], [-301, 1, 3, "Ruth"],
]

function dayFromNow(n) {
    const day = today()
    return new Date(day.getFullYear(), day.getMonth(), day.getDate() + n)
}

// Finished trips in the host's own vans, newest first. Any that would cross a
// real trip in the same van are left out.
export function sampleIncome(vans, trips) {
    if (vans.length === 0) return []
    return FINISHED.map(([end, spot, days, who], i) => {
        const van = vans[spot % vans.length]
        const price = Number(van.price) || 0
        return { id: `sample-${i}`, van, who, first: dayFromNow(end - days + 1), last: dayFromNow(end), days, price, total: price * days, when: "past" }
    }).filter(sample => !trips.some(trip => trip.van._id === sample.van._id && trip.first <= sample.last && sample.first <= trip.last))
}

export const SAMPLE_REVIEWS = [
    { id: "1", rating: 5, name: "Elliot", ago: -5, text: "The beach bum is such an awesome van! Such a comfortable trip. We had it for 2 weeks and there was not a single issue. Super clean when we picked it up and the host is very comfortable and understanding. Highly recommend!" },
    { id: "2", rating: 4, name: "Sandy", ago: -18, text: "This is our third time using the Modest Explorer for our travels and we love it! No complaints, absolutely perfect!" },
    { id: "3", rating: 3, name: "Jelly", ago: -70, text: "Wasn’t the best experience. Have stayed at a cleaner place." },
    { id: "4", rating: 3, name: "Neil", ago: -110, text: "The staff is not as friendly. Overall a good experience though." },
].map(review => ({ ...review, date: dayFromNow(review.ago) }))
