
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useMain } from "../context/MainContext";

export default function Protected({ children }) {
    const { user, loading } = useMain();
    const router = useRouter();
    useEffect(() => {
        if (!loading && !user) {
            router.replace("/login");
        }
    }, [loading, user, router]);
    if (loading || !user) {
        return (
            <div className="p-10 text-slate-500">
                Loading your learning space...
            </div>
        );
    }
    return children;
}
