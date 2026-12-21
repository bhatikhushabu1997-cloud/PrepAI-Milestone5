
import Link from "next/link";
import { BookOpen, BrainCircuit, Mic, FileText, ArrowRight, CheckCircle2 } from "lucide-react";
export default function Home() {
    return (
        <div className="min-h-screen bg-white">
            <header className="max-w-7xl mx-auto px-6 py-6 flex justify-between items-center">
                <div className="text-2xl font-black text-indigo-600 flex gap-2">
                    <BookOpen />
                    PrepAI
                </div>

                <div className="flex gap-3">
                    <Link href="/login" className="px-5 py-2 font-semibold">
                        Login
                    </Link>

                    <Link
                        href="/register"
                        className="px-5 py-2 rounded-xl bg-indigo-600 text-white"
                    >
                        Get started
                    </Link>

                </div>
            </header>

            <section className="max-w-7xl mx-auto px-6 py-20 grid lg:grid-cols-2 gap-12 items-center">
                <div>
                    <span className="text-indigo-600 font-bold text-sm">
                        YOUR AI EXAM PREP COMPANION
                    </span>

                    <h1 className="text-5xl md:text-6xl font-black tracking-tight mt-5 leading-tight">

                        Turn your notes into{" "}

                        <span className="text-indigo-600">
                            better results.
                        </span>

                    </h1>

                    <p className="text-lg text-slate-500 mt-6 leading-8">

                        Upload your study PDFs. Ask questions, practice with AI
                        flashcards and quizzes, and build a study plan that
                        keeps you on track.

                    </p>

                    <Link
                        href="/register"
                        className="inline-flex items-center gap-3 mt-8 px-7 py-4 rounded-xl bg-indigo-600 text-white font-semibold"
                    >
                        Start learning
                        <ArrowRight size={18} />
                    </Link>

                    <div className="flex flex-wrap gap-5 mt-8 text-sm text-slate-500">

                        {[
                            "PDF-grounded answers",
                            "Personal study plans",
                            "Learn at your pace"
                        ].map((x) => (

                            <span key={x} className="flex gap-2">

                                <CheckCircle2
                                    className="text-emerald-500"
                                    size={18}
                                />

                                {x}

                            </span>

                        ))}

                    </div>

                </div>

                <div className="rounded-3xl bg-indigo-50 p-8 grid grid-cols-2 gap-4">

                    <div className="bg-white rounded-2xl p-6 shadow-sm">
                        <FileText className="text-indigo-600" />
                        <h3 className="font-bold mt-4">Your PDFs</h3>
                        <p className="text-sm text-slate-500 mt-2">One smart library</p>
                    </div>

                    <div className="bg-white rounded-2xl p-6 shadow-sm">
                        <BrainCircuit className="text-indigo-600" />
                        <h3 className="font-bold mt-4">AI Tutor</h3>
                        <p className="text-sm text-slate-500 mt-2">Answers with sources</p>
                    </div>

                    <div className="bg-white rounded-2xl p-6 shadow-sm">
                        <BookOpen className="text-indigo-600" />
                        <h3 className="font-bold mt-4">Flashcards</h3>
                        <p className="text-sm text-slate-500 mt-2">Active recall practice</p>
                    </div>

                    <div className="bg-white rounded-2xl p-6 shadow-sm">
                        <Mic className="text-indigo-600" />
                        <h3 className="font-bold mt-4">Voice mode</h3>
                        <p className="text-sm text-slate-500 mt-2">Ask out loud</p>
                    </div>

                </div>

            </section>

        </div>

    );

}
