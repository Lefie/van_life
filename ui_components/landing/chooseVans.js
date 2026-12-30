// Picks which live listings the landing page shows.

export const TYPES = ["simple", "rugged", "luxury"]

const MIN_WIDTH = 450
const TIMEOUT = 6000

export const typeName = (type) => type.charAt(0).toUpperCase() + type.slice(1)

// true when a photo loads and is big enough to look good at this size
function photoWorks(url) {
    return new Promise(resolve => {
        const img = new Image()
        const timer = setTimeout(() => resolve(false), TIMEOUT)
        const done = (ok) => { clearTimeout(timer); resolve(ok) }
        img.onload = () => done(img.naturalWidth >= MIN_WIDTH)
        img.onerror = () => done(false)
        img.src = url
    })
}

export async function chooseVans(vans) {
    const urls = [...new Set(vans.map(v => v.imageUrl).filter(Boolean))]
    const checks = await Promise.all(urls.map(photoWorks))
    const good = new Set(urls.filter((_, i) => checks[i]))

    // two vans per type: cheapest first, without repeating a photo when possible
    const used = new Set()
    const groups = TYPES.map(type => {
        const all = vans.filter(v => v.type === type).sort((a, b) => a.price - b.price)
        const withPhoto = all.filter(v => good.has(v.imageUrl))
        const picks = []
        const add = (list) => list.forEach(v => {
            if (picks.length < 2 && !picks.includes(v)) {
                picks.push(v)
                used.add(v.imageUrl)
            }
        })
        withPhoto.forEach(v => { if (!used.has(v.imageUrl)) add([v]) })
        add(withPhoto)
        return { type, min: all[0]?.price, vans: picks }
    }).filter(group => group.vans.length > 0)

    // one van per photo for the moving wall
    const seen = new Set()
    const wall = vans.filter(v => {
        if (!good.has(v.imageUrl) || seen.has(v.imageUrl)) return false
        seen.add(v.imageUrl)
        return true
    }).slice(0, 10)

    return { groups, wall }
}
