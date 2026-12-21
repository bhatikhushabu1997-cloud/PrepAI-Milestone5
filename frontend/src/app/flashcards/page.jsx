
"use client";

import { useEffect, useState } from "react";

import AppShell from "../../components/AppShell";
import Protected from "../../components/Protected";
import api from "../../lib/api";

import { Trash2 } from "lucide-react";

export default function Flashcards() {

    const [docs, setDocs] = useState([]);
    const [decks, setDecks] = useState([]);

    const [doc, setDoc] = useState("");
    const [topic, setTopic] = useState("");

    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    async function load() {

        const [d, c] = await Promise.all([
            api.get("/documents/view"),
            api.get("/flashcards/view")
        ]);

        setDocs(d.data.data || []);
        setDecks(c.data.data || []);

    }

    useEffect(() => {

        load().catch((err) => {

            setError(
                err.response?.data?.message ||
                "Could not load flashcards"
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
        setMessage("");

        try {

            await api.post("/flashcards/generate", {
                documentId: doc,
                topic
            });
            setMessage("Flashcards generated successfully.");
            setTopic("");
            await load();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Flashcard generation failed"
            );
        } finally {
            setBusy(false);
        }

    }

    async function mark(deck, index, status) {
        setError("");
        try {
            await api.patch(`/flashcards/${deck._id}/card`, {
                cardIndex: index,
                status
            });
            await load();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Could not update card"
            );
        }
    }

    async function remove(id) {
        if (!confirm("Delete this flashcard deck?")) {
            return;
        }
        setError("");
        try {
            await api.delete(`/flashcards/${id}`);
            setMessage("Flashcard deck deleted.");
            await load();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Could not delete flashcard deck"
            );
        }
    }

    return (
        <Protected>
            <AppShell>
                <h1 className="page-title">
                    AI Flashcards
                </h1>
                <p className="muted mt-2">
                    Generate revision cards from your study material.
                </p>
                <form
                    onSubmit={generate}
                    className="panel mt-6 grid md:grid-cols-3 gap-3"
                >
                    <select
                        required
                        className="field"
                        value={doc}
                        onChange={(e) => setDoc(e.target.value)}
                    >
                        <option value="">
                            Select PDF
                        </option>
                        {docs.map((d) => (
                            <option key={d._id} value={d._id}>
                                {d.originalName}
                            </option>
                        ))}
                    </select>
                    <input
                        className="field"
                        placeholder="Topic (optional)"
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                    />
                    <button disabled={busy} className="primary">
                        {busy ? "Generating..." : "Generate flashcards"}
                    </button>
                </form>

                {error && (
                    <p className="text-rose-600 mt-3 text-sm">
                        {error}
                    </p>
                )}

                {message && (
                    <p className="text-emerald-700 mt-3 text-sm">
                        {message}
                    </p>
                )}

                <div className="space-y-6 mt-7">
                    {decks.map((deck) => (
                        <section key={deck._id}>
                            <div className="flex justify-between items-center mb-3">
                                <h2 className="font-bold text-lg">
                                    {deck.topic}
                                </h2>
                                <button
                                    onClick={() => remove(deck._id)}
                                    className="text-rose-500 flex gap-2 items-center text-sm"
                                >
                                    <Trash2 size={16} />
                                    Delete deck
                                </button>
                            </div>
                            <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
                                {deck.cards.map((card, index) => (
                                    <Card
                                        key={card._id || index}
                                        card={card}
                                        onMark={(status) => mark(deck, index, status)}
                                    />
                                ))}
                            </div>
                        </section>
                    ))}
                </div>
                {!decks.length && (
                    <div className="panel mt-6 text-center muted py-10">
                        Generate your first flashcard deck.
                    </div>
                )}
            </AppShell>
        </Protected>
    );
}

function Card({ card, onMark }) {
    const [flip, setFlip] = useState(false);
    return (
        <div className="panel min-h-52 flex flex-col">
            <button
                onClick={() => setFlip(!flip)}
                className="flex-1 text-left"
            >
                <p className="text-xs text-indigo-600 font-bold mb-3">
                    {flip ? "ANSWER" : "QUESTION"} · CLICK TO FLIP
                </p>

                <p className="font-semibold text-lg">
                    {flip ? card.back : card.front}
                </p>

            </button>

            <div className="flex gap-2 mt-5">

                <button
                    onClick={() => onMark("known")}
                    className="text-xs rounded-lg bg-emerald-50 text-emerald-700 px-3 py-2"
                >
                    Known
                </button>

                <button
                    onClick={() => onMark("unknown")}
                    className="text-xs rounded-lg bg-rose-50 text-rose-700 px-3 py-2"
                >
                    Review again
                </button>

                <span className="ml-auto text-xs text-slate-400">
                    {card.status}
                </span>

            </div>

        </div>

    );

}
