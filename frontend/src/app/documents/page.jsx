
"use client";

import { useEffect, useState } from "react";
import { toast } from "react-toastify";

import AppShell from "../../components/AppShell";
import Protected from "../../components/Protected";
import api from "../../lib/api";

import { FileUp, Trash2, FileText } from "lucide-react";

export default function Documents() {
    const [docs, setDocs] = useState([]);
    const [file, setFile] = useState(null);
    const [busy, setBusy] = useState(false);
    const [deletingId, setDeletingId] = useState(null);

    async function load() {
        const r = await api.get("/documents/view");
        setDocs(r.data.data || []);
    }

    useEffect(() => {
        load().catch((err) => {
            toast.error(
                err.response?.data?.message ||
                "Could not load documents"
            );
        });
    }, []);

    async function upload(e) {
        e.preventDefault();

        if (!file) {
            toast.warning("Please select a PDF file");
            return;
        }

        if (file.type !== "application/pdf") {
            toast.error("Only PDF files are allowed");
            return;
        }

        const formData = new FormData();
        formData.append("document", file);

        setBusy(true);

        try {
            await api.post("/documents/upload", formData);

            setFile(null);
            e.target.reset();

            toast.success("PDF uploaded successfully!");

            await load();
        } catch (err) {
            toast.error(
                err.response?.data?.message ||
                "Upload failed"
            );
        } finally {
            setBusy(false);
        }
    }

    async function remove(id) {
        if (deletingId) return;

        setDeletingId(id);

        try {
            await api.delete(`/documents/delete/${id}`);

            setDocs((prev) =>
                prev.filter((doc) => doc._id !== id)
            );

            toast.success("Document deleted successfully!");
        } catch (err) {
            toast.error(
                err.response?.data?.message ||
                "Could not delete document"
            );
        } finally {
            setDeletingId(null);
        }
    }

    return (
        <Protected>
            <AppShell>

                <h1 className="page-title">
                    My Documents
                </h1>

                <p className="muted mt-2">
                    Upload PDF notes (maximum 10 MB) to create your personal study library.
                </p>

                <form
                    onSubmit={upload}
                    className="panel mt-7 flex flex-col sm:flex-row gap-3"
                >
                    <input
                        type="file"
                        accept="application/pdf,.pdf"
                        required
                        className="field"
                        onChange={(e) =>
                            setFile(e.target.files[0] || null)
                        }
                    />

                    <button
                        type="submit"
                        disabled={busy}
                        className="primary flex gap-2 justify-center items-center"
                    >
                        <FileUp size={18} />
                        {busy ? "Processing..." : "Upload PDF"}
                    </button>
                </form>

                <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4 mt-6">

                    {docs.map((d) => (
                        <div className="panel" key={d._id}>

                            <div className="flex justify-between items-center">

                                <FileText className="text-indigo-600" size={22} />

                                <button
                                    type="button"
                                    onClick={() => remove(d._id)}
                                    disabled={deletingId === d._id}
                                    title="Delete PDF"
                                    className="text-rose-500 hover:text-rose-700 hover:bg-rose-50 p-2 rounded-lg transition disabled:opacity-50"
                                >
                                    <Trash2 size={18} />
                                </button>

                            </div>

                            <h3 className="font-bold mt-4 break-words">
                                {d.originalName}
                            </h3>

                            <p className="text-xs text-slate-500 mt-2">
                                {d.pages || 0} pages ·{" "}
                                {((d.size || 0) / 1024 / 1024).toFixed(2)} MB
                            </p>

                            <span
                                className={`inline-block mt-3 text-xs px-3 py-1 rounded-full ${
                                    d.status === "ready"
                                        ? "bg-emerald-50 text-emerald-700"
                                        : d.status === "failed"
                                            ? "bg-rose-50 text-rose-700"
                                            : "bg-amber-50 text-amber-700"
                                }`}
                            >
                                {d.status}
                            </span>

                        </div>
                    ))}

                </div>

                {!docs.length && (
                    <div className="panel text-center muted mt-6 py-12">
                        Your document library is empty.
                    </div>
                )}

            </AppShell>
        </Protected>
    );
}
