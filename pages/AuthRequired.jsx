import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useLocation } from "react-router-dom";

export default function AuthRequired(){
    const isLoggedin = JSON.parse(localStorage.getItem("isLoggedin"))
    const location = useLocation()

    if(isLoggedin) {
        return <Outlet />
    }else{
        return <Navigate 
        to="/login"
        replace
        state={location?.pathname}
         />
    }

}