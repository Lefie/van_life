import React from "react"
import driving from "../../assets/felt-vans/driving.png"
import noTrips from "../../assets/felt-vans/no-trips.png"
import noSaved from "../../assets/felt-vans/no-saved-vans.png"
import noPast from "../../assets/felt-vans/no-past-trips.png"
import noMessages from "../../assets/felt-vans/no-messages.png"

const STILL = { coming: noTrips, saved: noSaved, past: noPast, inbox: noMessages }

// The felt van drives while things load, and drives off when they are ready.
export function DrivingVan({ leaving, children }) {
    return (
        <div className={leaving ? "drive away" : "drive"}>
            <div className="lane" aria-hidden="true">
                <div className="road" />
                <span className="pebble" />
                <div className="car">
                    <span className="shade" />
                    <span className="puff" /><span className="puff" /><span className="puff" />
                    <div className="hop"><img src={driving} alt="" /></div>
                </div>
            </div>
            <p className="name" role="status">
                {children}
                <span aria-hidden="true"><span className="dot">.</span><span className="dot">.</span><span className="dot">.</span></span>
            </p>
        </div>
    )
}

// Nothing here yet: a parked van and a few words.
export function ParkedVan({ tab, children }) {
    return (
        <div className="parked">
            <div className="spot" aria-hidden="true">
                <div className={`toy ${tab}`}><i /><i /><i /><img src={STILL[tab]} alt="" /></div>
            </div>
            <p className="name">{children}</p>
        </div>
    )
}
