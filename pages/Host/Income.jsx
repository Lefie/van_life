import React, { useMemo, useState } from "react"
import { useOutletContext } from "react-router-dom"
import HostTripDialog from "../../ui_components/host/HostTripDialog"
import MonthCard from "../../ui_components/host/MonthCard"
import MonthCards from "../../ui_components/host/MonthCards"
import MonthPicker from "../../ui_components/host/MonthPicker"
import NoVans from "../../ui_components/host/NoVans"
import YearChart from "../../ui_components/host/YearChart"
import { count } from "../../ui_components/host/hostData"
import { isCalm } from "../../ui_components/landing/scroll"
import { sampleIncome } from "../../ui_components/host/sampleData"
import { dollars, shortRange, today } from "../../ui_components/van/dates"

const add = (trips) => trips.reduce((sum, trip) => sum + trip.total, 0)
const keyOf = (date) => date.getFullYear() * 12 + date.getMonth()
const monthName = (date) => date.toLocaleDateString("en-US", { month: "long" })
const monthYear = (date) => date.toLocaleDateString("en-US", { month: "long", year: "numeric" })

export default function Income() {
    const { vans, trips, base, say, reload } = useOutletContext()
    // the month on the calendars, counted from this one: -1 is last month
    const [ahead, setAhead] = useState(0)
    // the bar chosen in the chart
    const [picked, setPicked] = useState(null)
    const [trip, setTrip] = useState(null)
    const [open, setOpen] = useState(false)
    const show = (chosen) => { setTrip(chosen); setOpen(true) }

    async function canceled(gone) {
        setOpen(false)
        say(`${gone.who}’s trip is canceled. We told ${gone.who} and refunded ${dollars(gone.total)}.`)
        await reload()
        window.scrollTo({ top: 0, behavior: isCalm() ? "auto" : "smooth" })
    }

    // Finished trips are samples for now. To show the real ones, use
    // trips.filter(trip => trip.when === "past").reverse() here.
    const finished = useMemo(() => sampleIncome(vans, trips), [vans, trips])
    if (vans.length === 0) return <NoVans to={`${base}/vans/van/new`} />

    const now = today()
    const months = Array.from({ length: 12 }, (_, i) => {
        const date = new Date(now.getFullYear(), now.getMonth() - 11 + i, 1)
        const got = finished.filter(item => keyOf(item.last) === keyOf(date))
        return { key: keyOf(date), date, got, sum: add(got) }
    })

    // what the calendars show: finished trips, and the ones out or booked. A trip
    // counts toward the month it ends in. Months to come add up what is booked.
    const monthAt = (n) => new Date(now.getFullYear(), now.getMonth() + n, 1)
    const shown = monthAt(ahead)
    const booked = trips.filter(item => item.when !== "past")
    const endingIn = (list, date) => list.filter(item => keyOf(item.last) === keyOf(date))
    const counted = endingIn(ahead > 0 ? booked : finished, shown)
    const gap = add(counted) - add(endingIn(finished, monthAt(ahead - 1)))
    const activity = [...finished, ...booked]
        .filter(item => item.last >= shown && item.first < monthAt(ahead + 1))
        .sort((a, b) => a.first - b.first)
    const words = ahead > 0
        ? `${counted.length ? count(counted.length, "trip") : "No trips"} booked`
        : `${counted.length ? `${count(counted.length, "trip")} finished` : `No trips finished${ahead === 0 ? " yet" : ""}`}`
            + (gap !== 0 ? `, ${dollars(Math.abs(gap))} ${gap > 0 ? "more" : "less"} than ${monthName(monthAt(ahead - 1))}` : "")

    const month = months.find(item => item.key === picked)
    const rows = month ? month.got : months.slice().reverse().flatMap(item => item.got)

    return (
        <>
            <div className="wrap incs">
                <section className="mon" aria-label="Month by month">
                    <MonthCards many={vans.length > 3} header={arrows => (
                        <div className="mtop">
                            <div>
                                <MonthPicker name={monthYear(shown)} ahead={ahead} onChange={setAhead} />
                                <div className="fade" key={ahead}>
                                    <p className="huge">{dollars(add(counted))}</p>
                                    <p>{words}.</p>
                                </div>
                            </div>
                            <div className="mr">
                                <p className="keys" aria-hidden="true"><span className="k1">Finished</span><span className="k2">Booked</span></p>
                                {arrows}
                            </div>
                        </div>
                    )}>
                        {vans.map(van => <MonthCard key={van._id} van={van} month={shown} earned={add(counted.filter(item => item.van._id === van._id))} trips={activity.filter(item => item.van._id === van._id)} onOpen={show} />)}
                    </MonthCards>
                </section>

                <section className="cp" aria-label="Income by month">
                    <div className="bh2"><h2 className="heading">Last 12 months</h2><p className="tot">{dollars(add(months.flatMap(item => item.got)))}</p></div>
                    <YearChart months={months} picked={picked} onPick={setPicked} />
                </section>

                <section className="box">
                    <div className="bh">
                        <h2 className="heading">Finished trips</h2>
                        <span aria-live="polite">{rows.length > 0 && (month ? `${monthName(month.date)}, ` : "") + count(rows.length, "trip")}</span>
                        {month && <button type="button" className="link" onClick={() => setPicked(null)}>Show all 12 months</button>}
                    </div>
                    {rows.length > 0
                        ? <div className="scr" tabIndex={0} role="region" aria-label="Finished trips">
                            <ul>
                                {rows.map(item => (
                                    <li key={item.id}>
                                        <button type="button" className="tr2 pic" onClick={() => show(item)}>
                                            <span className="th"><img src={item.van.imageUrl} alt="" onError={(e) => { e.currentTarget.style.visibility = "hidden" }} /></span>
                                            <span className="two"><span className="name">{item.van.name}</span><span className="ln">{item.who}, {shortRange(item.first, item.last)}</span></span>
                                            <span className="end"><span className="amt">{dollars(item.total)}</span></span>
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </div>
                        : <p>{month ? "No trips finished that month." : "None yet"}</p>}
                </section>
            </div>
            <HostTripDialog trip={trip} open={open} onClose={() => setOpen(false)} vanLink={trip && `${base}/vans/${trip.van._id}`} onCanceled={canceled} />
        </>
    )
}
