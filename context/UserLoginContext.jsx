import React from "react";
import { createContext } from "react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";

export const UserLoginContext = createContext(null)

function isTokenValid(token) {
    if (!token) return false

    try{
        const decodeToken = jwtDecode(token)
        const currentTime = Date.now() / 1000
        const expTime = decodeToken.exp
        if (currentTime >= expTime) {
            return false
        }else {
            return true
        }
    }catch(err){
        console.log(err)
        return false
    }
}

function clearSession() {
    localStorage.removeItem("userInfo")
    localStorage.removeItem("jwt_token")
    localStorage.removeItem("isLoggedin")
}

// The login saved in this browser, or null. Anything expired or broken is cleared,
// so public pages stay open and account pages ask to log in.
function savedUser() {
    try {
        const user = JSON.parse(localStorage.getItem("userInfo"))
        if (user && isTokenValid(localStorage.getItem("jwt_token"))) return user
    } catch (err) {
        console.log(err)
    }
    clearSession()
    return null
}

export const UserLoginProvider = ({children}) => {
    // read before the first page shows, so it never looks logged out for a moment
    const [saved] = useState(savedUser)
    const [loginStatus, setLoginStatus] = useState(saved !== null)
    const [isHost, setIsHost] = useState(saved?.isHost || false)
    const [username, setUsername] = useState(saved?.name || "")
    const navigate = useNavigate()


    function handleLogin(login_info){
        let user= {
            "email":login_info.user["email"],
            "isHost":login_info.user["isHost"],
            "name":login_info.user["name"]
        }
        let user_info_str = JSON.stringify(user)
        const jwt_token = login_info["token"]
        setLoginStatus(true)
        if (login_info.user["isHost"] === true) {
            setIsHost(true)
        }
        setUsername(login_info.user["name"])
        localStorage.setItem("jwt_token", jwt_token)
        localStorage.setItem("userInfo",user_info_str)
        localStorage.setItem("isLoggedin", "true")
       
    }

    function logout(goHome = true) {
        console.log("logout function ")
        setLoginStatus(false)
        clearSession()
        setIsHost(false)
        setUsername("")
        if (goHome) navigate("/")
    }

    function getCurrentUser() {
        if (loginStatus === true){
            const userInfo = localStorage.getItem("userInfo")
            return userInfo ? JSON.parse(userInfo) : null
        }
        return null
    }

    // where the logo leads: trips for travelers, the dashboard for hosts
    const home = !loginStatus ? "/" : isHost ? `/host/${username}` : `/${username}`

    return (
        <UserLoginContext.Provider value={{username,home,isHost,loginStatus, logout, handleLogin, getCurrentUser}}>
            {children}
        </UserLoginContext.Provider>
    )
}

