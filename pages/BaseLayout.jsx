import React from "react";
import Nav from "../ui_components/Nav";
import Footer from "../ui_components/Footer"
import { Outlet, useLocation } from "react-router-dom";
import { withoutTab } from "../ui_components/trips/tabs";

export default function BaseLayout() {
    // redesigned pages bring their own navigation and footer: home, the van list, each van,
    // log in, sign up and each traveler's trips (/their-name)
    const isRedesigned = /^\/([^/]*|vans\/(?!hosts(\/|$))[^/]+)\/?$/.test(withoutTab(useLocation().pathname))

    return (
        <>
        {!isRedesigned && <Nav />}
        <Outlet />
        {!isRedesigned && <Footer />}
        </>
    )
}