
"use client";

import { useEffect, useState } from "react";

import AppShell from "../../components/AppShell";
import Protected from "../../components/Protected";
import api from "../../lib/api";

export default function Quizzes() {

    const [docs, setDocs] = useState([]);
    const [quizzes, setQuizzes] = useState([]);

    const [doc, setDoc] = useState("");
    const [active, setActive] = useState(null);
    const [answers, setAnswers] = useState([]);

    const [result, setResult] = useState(null);

    const [busy, setBusy] = useState(false);
    const [submitBusy, setSubmitBusy] = useState(false);

    const [error, setError] = useState("");

    async function load() {

        const [d, q] = await Promise.all([
            api.get("/documents/view"),
            api.get("/quizzes/view")
        ]);

        setDocs(d.data.data || []);
        setQuizzes(q.data.data || []);

    }

    useEffect(() => {

        load().catch((err) => {

            setError(
                err.response?.data?.message ||
                "Could not load quizzes"
            );

        });

    }, []);

    async function generate(e) {

        e.preventDefault();

        if (!doc) {
            setError("Please select a PDF");
            return;
        }

        setBusy(true);
        setError("");

        try {

            const r = await api.post("/quizzes/generate", {
                documentId: doc,
                title: "Banking Awareness Practice Quiz"
            });

            const quiz = r.data.data;

            setActive(quiz);
            setAnswers(new Array(quiz.questions.length).fill(""));
            setResult(null);

            await load();

        } catch (err) {

            setError(
                err.response?.data?.message ||
                "Quiz generation failed"
            );

        } finally {

            setBusy(false);

        }

    }

    async function submit() {

        if (!active) return;

        if (answers.length !== active.questions.length ||
            answers.some((answer) => !answer)) {

            setError("Please answer all questions before submitting.");
            return;

        }

        setSubmitBusy(true);
        setError("");

        try {

            const r = await api.post(
                `/quizzes/${active._id}/submit`,
                { answers }
            );

            setResult(r.data);

            await load();

        } catch (err) {

            setError(
                err.response?.data?.message ||
                "Quiz submission failed"
            );

        } finally {

            setSubmitBusy(false);

        }

    }

    return (

        <Protected>
            <AppShell>

                <h1 className="page-title">
                    Practice Quizzes
                </h1>

                <p className="muted mt-2">
                    Test your understanding with AI-generated MCQs.
                </p>

                <form
                    onSubmit={generate}
                    className="panel mt-6 flex flex-col sm:flex-row gap-3"
                >

                    <select
                        required
                        className="field"
                        value={doc}
                        onChange={(e) => setDoc(e.target.value)}
                    >

                        <option value="">
                            Select a study PDF
                        </option>

                        {docs.map((d) => (

                            <option key={d._id} value={d._id}>
                                {d.originalName}
                            </option>

                        ))}

                    </select>

                    <button disabled={busy} className="primary">

                        {busy ? "Creating quiz..." : "Generate quiz"}

                    </button>

                </form>

                {error && (
                    <p className="text-rose-600 mt-3">
                        {error}
                    </p>
                )}

                {active && (

                    <div className="panel mt-6">

                        <h2 className="font-bold text-xl">
                            {active.title}
                        </h2>

                        {active.questions.map((q, i) => {

                            const review = result?.review?.[i];

                            return (

                                <div className="py-5 border-b" key={q._id || i}>

                                    <p className="font-semibold">
                                        {i + 1}. {q.question}
                                    </p>

                                    <div className="grid sm:grid-cols-2 gap-2 mt-3">

                                        {q.options.map((option) => (

                                            <label
                                                key={option}
                                                className={`p-3 rounded-xl border cursor-pointer ${
                                                    answers[i] === option
                                                        ? "border-indigo-500 bg-indigo-50"
                                                        : "border-slate-200"
                                                }`}
                                            >

                                                <input
                                                    type="radio"
                                                    name={`q${i}`}
                                                    className="mr-2"
                                                    disabled={!!result}
                                                    checked={answers[i] === option}
                                                    onChange={() => {

                                                        setAnswers((old) => {

                                                            const updated = [...old];

                                                            updated[i] = option;

                                                            return updated;

                                                        });

                                                    }}
                                                />

                                                {option}

                                            </label>

                                        ))}

                                    </div>

                                    {result && (

                                        <div className="mt-3 text-sm">

                                            <p className={
                                                review?.isCorrect
                                                    ? "text-emerald-700"
                                                    : "text-rose-700"
                                            }>
                                                Correct answer: {review?.correctAnswer || q.correctAnswer}
                                            </p>

                                            <p className="text-slate-500 mt-1">
                                                {review?.explanation || q.explanation}
                                            </p>

                                        </div>

                                    )}

                                </div>

                            );

                        })}

                        {!result ? (

                            <button
                                onClick={submit}
                                disabled={submitBusy}
                                className="primary mt-5"
                            >
                                {submitBusy ? "Submitting..." : "Submit answers"}
                            </button>

                        ) : (

                            <div className="mt-5">

                                <p className="text-2xl font-black text-indigo-700">
                                    Score: {result.score}/{result.total}
                                </p>

                                <p className="text-slate-500 mt-1">
                                    Percentage: {result.percentage}%
                                </p>

                            </div>

                        )}

                    </div>

                )}

                <h2 className="font-bold text-lg mt-8">
                    Previous quizzes
                </h2>

                <div className="grid md:grid-cols-2 gap-3 mt-3">

                    {quizzes.map((q) => (

                        <div key={q._id} className="panel">

                            <p className="font-semibold">
                                {q.title}
                            </p>

                            <p className="text-sm text-slate-500 mt-2">
                                {q.attempts?.length || 0} attempts
                            </p>

                        </div>

                    ))}

                </div>

            </AppShell>
        </Protected>

    );

}
