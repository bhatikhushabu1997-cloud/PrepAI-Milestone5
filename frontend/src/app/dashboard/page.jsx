
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import AppShell from "../../components/AppShell";
import Protected from "../../components/Protected";
import api from "../../lib/api";

import {FileText, Layers, ClipboardCheck, CalendarDays } from "lucide-react";

export default function Dashboard() {

    const [docs, setDocs] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [chats, setChats] = useState([]);

    useEffect(() => {

        Promise.all([
            api.get("/documents/view"),
            api.get("/plans/view"),
            api.get("/chats/history")
        ])
            .then(([d, t, c]) => {

                setDocs(d.data.data || []);
                setTasks(t.data.data || []);
                setChats(c.data.data || []);

            })
            .catch((err) => {

                console.log(
                    err.response?.data?.message ||
                    "Dashboard data could not be loaded"
                );

            });

    }, []);

    const pendingTasks = tasks.filter(
        (task) => task.status === "pending"
    );

    const stats = [
        [FileText, "Documents", docs.length],
        [Layers, "Study tasks", tasks.length],
        [ClipboardCheck, "Recent chats", chats.length],
        [CalendarDays, "Pending tasks", pendingTasks.length]
    ];

    return (

        <Protected>
            <AppShell>

                <div className="flex justify-between items-center flex-wrap gap-4">

                    <div>

                        <p className="text-indigo-600 font-semibold">
                            YOUR LEARNING SPACE
                        </p>

                        <h1 className="page-title mt-2">
                            Dashboard
                        </h1>

                        <p className="muted mt-2">
                            A clear view of your exam preparation.
                        </p>

                    </div>

                    <Link href="/documents" className="primary">
                        Upload study PDF
                    </Link>

                </div>

                <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4 mt-8">

                    {stats.map(([Icon, name, value]) => (

                        <div className="panel" key={name}>

                            <Icon className="text-indigo-600" />

                            <p className="muted text-sm mt-4">
                                {name}
                            </p>

                            <p className="text-3xl font-black mt-1">
                                {value}
                            </p>

                        </div>

                    ))}

                </div>

                <div className="grid lg:grid-cols-2 gap-5 mt-6">

                    <section className="panel">

                        <div className="flex justify-between">

                            <h2 className="font-bold text-lg">
                                My documents
                            </h2>

                            <Link
                                className="text-indigo-600 text-sm"
                                href="/documents"
                            >
                                View all
                            </Link>

                        </div>

                        {docs.length ? (

                            docs.slice(0, 5).map((d) => (

                                <p
                                    key={d._id}
                                    className="py-3 border-b text-sm"
                                >

                                    {d.originalName}

                                    <span className="text-emerald-600 float-right">
                                        {d.status}
                                    </span>

                                </p>

                            ))

                        ) : (

                            <p className="muted py-8 text-center">
                                No PDFs yet. Upload your first study document.
                            </p>

                        )}

                    </section>

                    <section className="panel">

                        <div className="flex justify-between">

                            <h2 className="font-bold text-lg">
                                Upcoming study tasks
                            </h2>

                            <Link
                                className="text-indigo-600 text-sm"
                                href="/planner"
                            >
                                Open planner
                            </Link>

                        </div>

                        {tasks.length ? (

                            tasks.slice(0, 5).map((task) => (

                                <p
                                    key={task._id}
                                    className="py-3 border-b text-sm"
                                >

                                    {task.title}

                                    <span className="text-slate-400 float-right">
                                        {new Date(task.dueDate).toLocaleDateString()}
                                    </span>

                                </p>

                            ))

                        ) : (

                            <p className="muted py-8 text-center">
                                Your study plan will appear here.
                            </p>

                        )}

                    </section>

                </div>

            </AppShell>
        </Protected>

    );

}
