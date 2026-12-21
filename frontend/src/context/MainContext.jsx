
"use client";

import {createContext, useContext, useEffect, useState } from "react";
import api from "../lib/api";

const MainContext = createContext(null);
export function MainProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem("prepai_token");
        if (token) {
            api.get("/auth/me")
                .then((res) => {
                    const userData =
                        res.data.user ||
                        res.data.data?.user ||
                        res.data.data;
                    setUser(userData || null);
                })
                .catch(() => {
                    localStorage.removeItem("prepai_token");
                    setUser(null);
                })
                .finally(() => {
                    setLoading(false);
                });
        } else {
            setLoading(false);
        }
    }, []);

    const login = async (values) => {
        const { data } = await api.post("/auth/login", values);
        const token = data.token || data.data?.token;
        const userData = data.user || data.data?.user;
        if (!token) {
            throw new Error("Login token not received from server");
        }
        localStorage.setItem("prepai_token", token);
        setUser(userData || null);
        if (!userData) {
            const res = await api.get("/auth/me");
            setUser(
                res.data.user ||
                res.data.data?.user ||
                res.data.data ||
                null
            );
        }
    };

    const register = async (values) => {
        const { data } = await api.post("/auth/register", values);
        const token = data.token || data.data?.token;
        const userData = data.user || data.data?.user;
        if (!token) {
            throw new Error("Registration token not received from server");
        }
        localStorage.setItem("prepai_token", token);
        setUser(userData || null);
        if (!userData) {
            const res = await api.get("/auth/me");
            setUser(
                res.data.user ||
                res.data.data?.user ||
                res.data.data ||
                null
            );
        }
    };

    const logout = () => {
        localStorage.removeItem("prepai_token");
        setUser(null);
        window.location.href = "/login";
    };
    return (
        <MainContext.Provider
            value={{
                user,
                loading,
                login,
                register,
                logout
            }}
        >
            {children}
        </MainContext.Provider>
    );
}

export const useMain = () => useContext(MainContext);
