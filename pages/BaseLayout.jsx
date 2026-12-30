import React from "react";
import Nav from "../ui_components/Nav";
import Footer from "../ui_components/Footer"
import { Outlet, useLocation } from "react-router-dom";

export default function BaseLayout() {
    // redesigned pages bring their own navigation and footer: home, the van list and each van
    const isRedesigned = /^\/(vans(\/(?!hosts(\/|$))[^/]+)?\/?)?$/.test(useLocation().pathname)

    return (
        <>
        {!isRedesigned && <Nav />}
        <Outlet />
        {!isRedesigned && <Footer />}
        </>
    )
}