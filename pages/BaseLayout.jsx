import React from "react";
import Nav from "../ui_components/Nav";
import Footer from "../ui_components/Footer"
import { Outlet, useLocation } from "react-router-dom";

export default function BaseLayout() {
    // the landing page brings its own navigation and footer
    const isLanding = useLocation().pathname === "/"

    return (
        <>
        {!isLanding && <Nav />}
        <Outlet />
        {!isLanding && <Footer />}
        </>
    )
}