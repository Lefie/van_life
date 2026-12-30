import { getVans } from "../../apis"

let latest = null

// The vans from the last load, or null. Lets a page show them at once while they refresh.
export const lastVans = () => latest

export async function loadVans() {
    latest = await getVans()
    return latest
}
