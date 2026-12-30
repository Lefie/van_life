// Sorting and choosing for the van list.

const PER_SHELF = 5

export const lowestPrice = (vans) => Math.min(...vans.map(v => v.price))

export const byPrice = (vans, highFirst) =>
    [...vans].sort((a, b) => highFirst ? b.price - a.price : a.price - b.price)

// Cheapest first. A repeated photo is only used when there are too few different ones.
export function pickForShelf(vans) {
    const sorted = byPrice(vans)
    const seen = new Set()
    const fresh = sorted.filter(v => !seen.has(v.imageUrl) && seen.add(v.imageUrl))
    const repeats = sorted.filter(v => !fresh.includes(v))
    return byPrice([...fresh, ...repeats].slice(0, PER_SHELF))
}
