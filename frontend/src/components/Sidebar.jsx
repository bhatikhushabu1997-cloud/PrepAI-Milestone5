
"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {BookOpen, LayoutDashboard, FileText, MessageCircle, Layers, ClipboardCheck, CalendarDays, Mic, LogOut} from "lucide-react";
import { useMain } from "../context/MainContext";
const links = [
    ["Dashboard", "/dashboard", LayoutDashboard],
    ["My Documents", "/documents", FileText],
    ["AI Tutor", "/chat", MessageCircle],
    ["Flashcards", "/flashcards", Layers],
    ["Quizzes", "/quizzes", ClipboardCheck],
    ["Study Planner", "/planner", CalendarDays],
];

export default function Sidebar() {
    const path = usePathname();
    const { user, logout } = useMain();
    return (
        <aside className="w-64 shrink-0 bg-white border-r border-slate-200 min-h-screen p-5 hidden md:flex md:flex-col">
            <Link
                href="/dashboard"
                className="text-2xl font-black text-indigo-600 flex items-center gap-2"
            >
                <BookOpen />
                PrepAI
            </Link>
            <p className="text-xs text-slate-400 mt-2 mb-8">
                YOUR PERSONAL STUDY PARTNER
            </p>
            <nav className="space-y-2 flex-1">
                {links.map(([label, url, Icon]) => (
                    <Link
                        key={url}
                        href={url}
                        className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium ${
                            path === url
                                ? "bg-indigo-50 text-indigo-700"
                                : "text-slate-600 hover:bg-slate-50"
                        }`}
                    >
                        <Icon size={18} />
                        {label}
                    </Link>
                ))}
            </nav>

            <div className="border-t pt-4">
                <p className="font-semibold text-sm">
                    {user?.name || "Student"}
                </p>
                <button
                    onClick={logout}
                    className="mt-3 text-sm text-rose-600 flex gap-2 items-center"
                >
                    <LogOut size={16} />
                    Logout
                </button>
            </div>
        </aside>
    );
}
