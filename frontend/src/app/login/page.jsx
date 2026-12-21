
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { useMain } from "../../context/MainContext";

export default function Login() {

    const [form, setForm] = useState({
        email: "",
        password: ""
    });

    const [busy, setBusy] = useState(false);

    const { login } = useMain();
    const router = useRouter();

    async function submit(e) {

        e.preventDefault();
        setBusy(true);
        try {
            await login(form);
            toast.success("Login successful! Welcome back to PrepAI.");
            router.push("/dashboard");
        } catch (err) {
            toast.error(
                err.response?.data?.message ||
                err.message ||
                "Login failed"
            );
        } finally {
            setBusy(false);
        }
    }

    return (
        <AuthFrame
            title="Welcome back"
            subtitle="Continue your exam preparation"
        >
            <form onSubmit={submit} className="space-y-4">
                <input
                    required
                    type="email"
                    placeholder="Email address"
                    className="field"
                    value={form.email}
                    onChange={(e) => setForm({
                        ...form,
                        email: e.target.value
                    })}
                />

                <input
                    required
                    type="password"
                    placeholder="Password"
                    className="field"
                    value={form.password}
                    onChange={(e) => setForm({
                        ...form,
                        password: e.target.value
                    })}
                />

                <button
                    disabled={busy}
                    className="primary w-full"
                >
                    {busy ? "Signing in..." : "Login"}
                </button>

            </form>

            <p className="text-sm text-center mt-5">
                New to PrepAI?{" "}
                <Link
                    className="text-indigo-600 font-semibold"
                    href="/register"
                >
                    Create account
                </Link>
            </p>

        </AuthFrame>

    );

}

function AuthFrame({ title, subtitle, children }) {

    return (
        <div className="min-h-screen grid place-items-center p-5">
            <div className="bg-white border rounded-3xl p-8 w-full max-w-md shadow-sm">
                <Link href="/" className="text-indigo-600 font-black text-xl">
                    PrepAI
                </Link>

                <h1 className="text-3xl font-bold mt-8">
                    {title}
                </h1>

                <p className="text-slate-500 mt-2 mb-7">
                    {subtitle}
                </p>

                {children}

            </div>

        </div>

    );

}
