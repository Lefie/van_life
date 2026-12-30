import React from "react";
import Nav from "../ui_components/Nav";
import Footer from "../ui_components/Footer"
import { Outlet, useLocation } from "react-router-dom";

export default function BaseLayout() {
    // redesigned pages bring their own navigation and footer: home, the van list, each van,
    // log in and sign up
    const isRedesigned = /^\/((vans(\/(?!hosts(\/|$))[^/]+)?|login|register)\/?)?$/.test(useLocation().pathname)

    return (
        <>
        {!isRedesigned && <Nav />}
        <Outlet />
        {!isRedesigned && <Footer />}
        </>
    )
}