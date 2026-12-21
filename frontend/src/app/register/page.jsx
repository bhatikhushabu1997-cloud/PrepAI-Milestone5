
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { useMain } from "../../context/MainContext";

export default function Register() {

    const [form, setForm] = useState({
        name: "",
        email: "",
        password: ""
    });

    const [busy, setBusy] = useState(false);

    const { register } = useMain();
    const router = useRouter();

    async function submit(e) {
        e.preventDefault();
        setBusy(true);
        try {
            await register(form);
            toast.success("Registration successful! Please login.");
            router.push("/login");
        } catch (err) {
            toast.error(
                err.response?.data?.message ||
                err.message ||
                "Registration failed"
            );

        } finally {
            setBusy(false);
        }
    }

    return (
        <div className="min-h-screen grid place-items-center p-5">
            <div className="bg-white border rounded-3xl p-8 w-full max-w-md">

                <Link href="/" className="text-indigo-600 font-black text-xl">
                    PrepAI
                </Link>

                <h1 className="text-3xl font-bold mt-8">
                    Create your account
                </h1>

                <p className="text-slate-500 mt-2 mb-7">
                    Start learning smarter with your PDFs.
                </p>

                <form onSubmit={submit} className="space-y-4">

                    <input
                        required
                        placeholder="Full name"
                        className="field"
                        value={form.name}
                        onChange={(e) => setForm({
                            ...form,
                            name: e.target.value
                        })}
                    />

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
                        minLength="8"
                        type="password"
                        placeholder="Password (8+ characters)"
                        className="field"
                        value={form.password}
                        onChange={(e) => setForm({
                            ...form,
                            password: e.target.value
                        })}
                    />

                    <button
                        type="submit"
                        disabled={busy}
                        className="primary w-full"
                    >
                        {busy ? "Creating account..." : "Create account"}
                    </button>

                </form>

                <p className="text-sm text-center mt-5">
                    Already registered?{" "}
                    <Link
                        href="/login"
                        className="text-indigo-600 font-semibold"
                    >
                        Login
                    </Link>
                </p>

            </div>

        </div>

    );

}
