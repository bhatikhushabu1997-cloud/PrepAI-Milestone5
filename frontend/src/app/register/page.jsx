"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { useMain } from "../../context/MainContext";

import {
    Brain,
    BookOpen,
    Target,
    TrendingUp,
    ShieldCheck,
    Sparkles,
    ArrowRight,
    GraduationCap,
    CheckCircle2,
    UserRound,
    Mail,
    LockKeyhole
} from "lucide-react";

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

        <div className="h-screen w-full overflow-hidden bg-[#f7f8fc] flex">

            {/* LEFT SIDE */}

            <div className="hidden lg:flex lg:w-1/2 xl:w-[55%] relative overflow-hidden bg-[#171747] text-white flex-col justify-between p-12 xl:p-16">

                {/* Background Effects */}

                <div className="absolute -top-40 -left-32 w-[500px] h-[500px] bg-indigo-500/20 rounded-full blur-[100px]" />

                <div className="absolute bottom-0 right-0 w-[450px] h-[450px] bg-purple-500/20 rounded-full blur-[100px]" />

                <div
                    className="absolute inset-0 opacity-[0.07]"
                    style={{
                        backgroundImage: "radial-gradient(#ffffff 1px, transparent 1px)",
                        backgroundSize: "28px 28px"
                    }}
                />

                {/* Logo */}

                <Link href="/" className="relative z-10 flex items-center gap-3 w-fit">

                    <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center backdrop-blur-md">
                        <Brain size={27} className="text-indigo-300" />
                    </div>

                    <div>
                        <h2 className="text-2xl font-black tracking-tight">
                            Prep<span className="text-indigo-300">AI</span>
                        </h2>

                        <p className="text-[10px] tracking-[3px] uppercase text-indigo-200">
                            Smart Learning Platform
                        </p>
                    </div>

                </Link>

                {/* Main Content */}

                <div className="relative z-10 max-w-xl">

                    <div className="inline-flex items-center gap-2 bg-white/10 border border-white/15 px-4 py-2 rounded-full text-sm text-indigo-100 mb-8 backdrop-blur-md">
                        <Sparkles size={16} className="text-yellow-300" />
                        Start your journey with PrepAI
                    </div>

                    <h1 className="text-4xl xl:text-6xl font-extrabold leading-[1.15] tracking-tight">
                        Build Your Future.
                        <br />

                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 via-purple-300 to-pink-300">
                            One Step at a Time.
                        </span>
                    </h1>

                    <p className="text-indigo-100/75 text-base xl:text-lg leading-8 mt-6 max-w-lg">
                        Create your account and unlock a smarter way to prepare for competitive exams with personalized AI-powered learning.
                    </p>

                    {/* Features */}

                    <div className="grid grid-cols-2 gap-4 mt-10">

                        <Feature
                            icon={<BookOpen size={21} />}
                            title="Smart Learning"
                            subtitle="Study with your PDFs"
                        />

                        <Feature
                            icon={<Target size={21} />}
                            title="Practice Tests"
                            subtitle="Prepare with confidence"
                        />

                        <Feature
                            icon={<TrendingUp size={21} />}
                            title="Track Progress"
                            subtitle="See your improvement"
                        />

                        <Feature
                            icon={<ShieldCheck size={21} />}
                            title="Secure Account"
                            subtitle="Your data stays protected"
                        />

                    </div>

                    {/* Bottom Card */}

                    <div className="mt-9 bg-white/[0.08] border border-white/15 rounded-2xl p-5 backdrop-blur-md flex items-center gap-5">

                        <div className="w-16 h-16 shrink-0 rounded-2xl bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center shadow-lg shadow-indigo-900/30">
                            <GraduationCap size={34} />
                        </div>

                        <div className="flex-1">
                            <p className="font-bold text-lg">
                                Learn. Practice. Succeed.
                            </p>

                            <p className="text-sm text-indigo-100/70 mt-1">
                                Your next achievement begins with one decision.
                            </p>
                        </div>

                        <ArrowRight className="text-indigo-300 shrink-0" />

                    </div>

                </div>

                {/* Footer */}

                <div className="relative z-10 flex justify-between items-center text-xs text-indigo-200/60">
                    <p>© 2026 PrepAI. All rights reserved.</p>
                    <p>Learn • Practice • Succeed</p>
                </div>

            </div>

            {/* RIGHT SIDE */}

            <div className="w-full lg:w-1/2 xl:w-[45%] h-full flex items-center justify-center px-5 sm:px-10 lg:px-12 xl:px-20 relative overflow-y-auto">

                {/* Background Effects */}

                <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-100/60 rounded-full blur-[90px] pointer-events-none" />

                <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-100/50 rounded-full blur-[90px] pointer-events-none" />

                <div className="relative z-10 w-full max-w-[430px] py-6">

                    {/* Mobile Logo */}

                    <div className="lg:hidden flex justify-center mb-7">

                        <Link href="/" className="flex items-center gap-3">

                            <div className="w-11 h-11 rounded-xl bg-indigo-600 flex items-center justify-center text-white">
                                <Brain size={25} />
                            </div>

                            <span className="text-2xl font-black text-slate-900">
                                Prep<span className="text-indigo-600">AI</span>
                            </span>

                        </Link>

                    </div>

                    {/* Heading */}

                    <div className="mb-7">

                        <div className="inline-flex items-center gap-2 text-indigo-600 bg-indigo-50 border border-indigo-100 px-3 py-1.5 rounded-full text-xs font-bold mb-4">
                            <Sparkles size={14} />
                            CREATE YOUR ACCOUNT
                        </div>

                        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                            Get Started!
                        </h1>

                        <p className="text-slate-500 mt-3 text-sm sm:text-base">
                            Create your account and start learning smarter.
                        </p>

                    </div>

                    {/* Register Form */}

                    <form onSubmit={submit} className="space-y-4">

                        {/* Name */}

                        <div>

                            <label className="block text-sm font-semibold text-slate-700 mb-2">
                                Full Name
                            </label>

                            <div className="relative">

                                <UserRound
                                    size={19}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                                />

                                <input
                                    required
                                    type="text"
                                    placeholder="Enter your full name"
                                    className="w-full h-13 px-11 rounded-xl border border-slate-200 bg-white text-slate-800 text-sm outline-none transition-all placeholder:text-slate-400 hover:border-indigo-300 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                                    value={form.name}
                                    onChange={(e) => setForm({
                                        ...form,
                                        name: e.target.value
                                    })}
                                />

                            </div>

                        </div>

                        {/* Email */}

                        <div>

                            <label className="block text-sm font-semibold text-slate-700 mb-2">
                                Email Address
                            </label>

                            <div className="relative">

                                <Mail
                                    size={19}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                                />

                                <input
                                    required
                                    type="email"
                                    placeholder="Enter your email address"
                                    className="w-full h-13 px-11 rounded-xl border border-slate-200 bg-white text-slate-800 text-sm outline-none transition-all placeholder:text-slate-400 hover:border-indigo-300 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                                    value={form.email}
                                    onChange={(e) => setForm({
                                        ...form,
                                        email: e.target.value
                                    })}
                                />

                            </div>

                        </div>

                        {/* Password */}

                        <div>

                            <label className="block text-sm font-semibold text-slate-700 mb-2">
                                Password
                            </label>

                            <div className="relative">

                                <LockKeyhole
                                    size={19}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                                />

                                <input
                                    required
                                    minLength="8"
                                    type="password"
                                    placeholder="Create password (8+ characters)"
                                    className="w-full h-13 px-11 rounded-xl border border-slate-200 bg-white text-slate-800 text-sm outline-none transition-all placeholder:text-slate-400 hover:border-indigo-300 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                                    value={form.password}
                                    onChange={(e) => setForm({
                                        ...form,
                                        password: e.target.value
                                    })}
                                />

                            </div>

                            <p className="text-xs text-slate-400 mt-2">
                                Password must contain at least 8 characters.
                            </p>

                        </div>

                        {/* Submit */}

                        <button
                            type="submit"
                            disabled={busy}
                            className="w-full h-14 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white font-bold text-base shadow-lg shadow-indigo-500/25 transition-all duration-300 flex items-center justify-center gap-3 disabled:opacity-60 disabled:cursor-not-allowed active:scale-[0.98]"
                        >

                            {busy ? "Creating account..." : "Create Account"}

                            {!busy && <ArrowRight size={19} />}

                        </button>

                    </form>

                    {/* Divider */}

                    <div className="flex items-center gap-4 my-6">

                        <div className="h-px flex-1 bg-slate-200" />

                        <span className="text-xs text-slate-400 font-medium">
                            ALREADY HAVE AN ACCOUNT?
                        </span>

                        <div className="h-px flex-1 bg-slate-200" />

                    </div>

                    {/* Login Link */}

                    <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-center">

                        <p className="text-sm text-slate-600">
                            Already registered?
                        </p>

                        <Link
                            href="/login"
                            className="inline-flex items-center justify-center gap-2 mt-2 text-indigo-600 font-bold hover:text-indigo-800 transition-colors"
                        >
                            Login to your account
                            <ArrowRight size={16} />
                        </Link>

                    </div>

                    {/* Security */}

                    <div className="flex justify-center items-center gap-2 mt-6 text-xs text-slate-400">
                        <CheckCircle2 size={15} className="text-green-500" />
                        Secure registration • Your data is protected
                    </div>

                    <p className="text-center text-xs text-slate-400 mt-5">
                        © 2026 PrepAI. All rights reserved.
                    </p>

                </div>

            </div>

        </div>

    );

}

/* Feature Component */

function Feature({ icon, title, subtitle }) {

    return (

        <div className="flex items-center gap-3 bg-white/[0.07] border border-white/10 rounded-xl p-3.5 backdrop-blur-sm hover:bg-white/[0.12] transition-all">

            <div className="w-10 h-10 shrink-0 rounded-xl bg-indigo-400/20 text-indigo-200 flex items-center justify-center">
                {icon}
            </div>

            <div className="min-w-0">

                <h3 className="font-bold text-sm text-white">
                    {title}
                </h3>

                <p className="text-[11px] text-indigo-100/60 mt-1">
                    {subtitle}
                </p>

            </div>

        </div>

    );

}