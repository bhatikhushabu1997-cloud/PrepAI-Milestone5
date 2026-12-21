
"use client";

import { useEffect, useState } from "react";
import AppShell from "../../components/AppShell";
import Protected from "../../components/Protected";
import api from "../../lib/api";

import ReactMarkdown from "react-markdown";
import {Send, MessageCircle, Plus, Trash2, Paperclip, Mic, Square, Loader2, X, FileText, Volume2 } from "lucide-react";

export default function Chat() {
    const [docs, setDocs] = useState([]);
    const [history, setHistory] = useState([]);

    const [doc, setDoc] = useState("");
    const [question, setQuestion] = useState("");

    const [messages, setMessages] = useState([]);
    const [attachments, setAttachments] = useState([]);

    const [busy, setBusy] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [recording, setRecording] = useState(false);
    const [speaking, setSpeaking] = useState(false);

    const [seconds, setSeconds] = useState(0);

    const [chatId, setChatId] = useState(null);
    const [error, setError] = useState("");

    const [recognition, setRecognition] = useState(null);
    const [timerId, setTimerId] = useState(null);
    const [shouldAsk, setShouldAsk] = useState(false);

    // Initial Load
    useEffect(() => {
        loadDocuments();
        loadHistory();

        return () => {
            window.speechSynthesis?.cancel();
        };
    }, []);

    // Auto Scroll to Latest Message
    useEffect(() => {
        const messageEnd = document.getElementById("messages-end");

        messageEnd?.scrollIntoView({
            behavior: "smooth"
        });
    }, [messages, busy]);

    // Recording Timer Cleanup
    useEffect(() => {
        return () => {
            if (timerId) {
                clearInterval(timerId);
            }
        };
    }, [timerId]);

    // Load Documents
    async function loadDocuments() {
        try {
            const r = await api.get("/documents/view");
            setDocs(r.data.data || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Could not load documents"
            );
        }
    }

    // Load Chat History
    async function loadHistory() {
        try {
            const r = await api.get("/chats/history");
            setHistory(r.data.data || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Could not load chat history"
            );
        }
    }

    // Stop Timer
    function stopTimer() {
        if (timerId) {
            clearInterval(timerId);
            setTimerId(null);
        }
    }

    // New Chat
    function newChat() {
        setShouldAsk(false);

        if (recognition) {
            recognition.onend = null;
            recognition.stop();
            setRecognition(null);
        }

        stopTimer();
        window.speechSynthesis?.cancel();

        setChatId(null);
        setMessages([]);
        setQuestion("");
        setAttachments([]);
        setDoc("");
        setError("");

        setRecording(false);
        setSpeaking(false);
        setSeconds(0);
    }

    // Open Previous Chat
    async function openChat(id) {
        setError("");

        try {
            const r = await api.get(`/chats/${id}`);

            const chat = r.data.data || r.data.chat || r.data;

            setChatId(chat._id);

            setMessages(
                (chat.messages || []).map((message) => ({
                    ...message,
                    content: cleanCitations(message.content || "")
                }))
            );

            setQuestion("");
            setAttachments([]);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Could not open chat"
            );
        }
    }

    // Delete Chat
    async function deleteChat(id) {
        if (!confirm("Delete this chat?")) {
            return;
        }

        try {
            await api.delete(`/chats/${id}`);

            if (chatId === id) {
                newChat();
            }

            toastMessage("Chat deleted successfully!");

            await loadHistory();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Could not delete chat"
            );
        }
    }

    // Simple Success Message
    function toastMessage(message) {
        // Uses browser notification area through existing error/success UI
        setError("");
        window.alert(message);
    }

    // Remove PDF Citations
    function cleanCitations(text) {
        return text
            .replace(/【[^】]*】/g, "")
            .replace(/\s{2,}/g, " ")
            .trim();
    }

    // Upload PDF
    async function uploadFiles(e) {
        const files = Array.from(e.target.files || []);

        if (!files.length) {
            return;
        }

        setError("");
        setUploading(true);

        try {
            for (const file of files) {
                if (
                    file.type !== "application/pdf" ||
                    !file.name.toLowerCase().endsWith(".pdf")
                ) {
                    setError(
                        `${file.name}: Only PDF files are allowed.`
                    );
                    continue;
                }

                if (file.size > 10 * 1024 * 1024) {
                    setError(
                        `${file.name}: Maximum file size is 10 MB.`
                    );
                    continue;
                }

                const formData = new FormData();
                formData.append("document", file);

                const r = await api.post(
                    "/documents/upload",
                    formData
                );

                const uploadedDoc = r.data.data;

                if (!uploadedDoc?._id) {
                    throw new Error(
                        "Uploaded document ID was not returned."
                    );
                }

                setAttachments((old) => {
                    if (
                        old.some(
                            (item) => item.id === uploadedDoc._id
                        )
                    ) {
                        return old;
                    }

                    return [
                        ...old,
                        {
                            id: uploadedDoc._id,
                            name: uploadedDoc.originalName || file.name
                        }
                    ];
                });
            }

            await loadDocuments();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                "File upload failed."
            );
        } finally {
            setUploading(false);
            e.target.value = "";
        }
    }

    // Remove Attached PDF
    function removeAttachment(id) {
        setAttachments((old) =>
            old.filter((item) => item.id !== id)
        );
    }

    // Recording Timer
    function startTimer() {
        setSeconds(0);

        if (timerId) {
            clearInterval(timerId);
        }

        const id = setInterval(() => {
            setSeconds((prev) => prev + 1);
        }, 1000);

        setTimerId(id);
    }

    // Format Recording Time
    function formatTime(time) {
        const minutes = Math.floor(time / 60);
        const remainingSeconds = time % 60;

        return (
            String(minutes).padStart(2, "0") +
            ":" +
            String(remainingSeconds).padStart(2, "0")
        );
    }

    // Voice Recording
    function startRecording() {
        const SR =
            window.SpeechRecognition ||
            window.webkitSpeechRecognition;

        if (!SR) {
            setError(
                "Speech recognition is not supported. Please use Google Chrome."
            );
            return;
        }

        setError("");
        setSpeaking(false);

        window.speechSynthesis?.cancel();

        const speechRecognition = new SR();

        speechRecognition.lang = "en-IN";
        speechRecognition.interimResults = true;
        speechRecognition.continuous = true;

        setRecognition(speechRecognition);
        setShouldAsk(true);

        const baseQuestion = question.trim();

        speechRecognition.onstart = () => {
            setRecording(true);
            startTimer();
        };

        speechRecognition.onresult = (e) => {
            let transcript = "";

            for (let i = 0; i < e.results.length; i++) {
                transcript += e.results[i][0].transcript + " ";
            }

            const updatedText = (
                baseQuestion + " " + transcript
            ).trim();

            setQuestion(updatedText);
        };

        speechRecognition.onerror = (e) => {
            stopTimer();
            setRecording(false);

            if (
                e.error !== "no-speech" &&
                e.error !== "aborted"
            ) {
                setError(
                    "Microphone error. Please check microphone permission."
                );
            }
        };

        speechRecognition.onend = () => {
            stopTimer();
            setRecording(false);

            let transcript = "";

            if (speechRecognition.results) {
                for (
                    let i = 0;
                    i < speechRecognition.results.length;
                    i++
                ) {
                    transcript +=
                        speechRecognition.results[i][0].transcript + " ";
                }
            }

            const finalQuestion = (
                baseQuestion + " " + transcript
            ).trim();

            setQuestion(finalQuestion);
            setRecognition(null);

            if (finalQuestion && shouldAsk) {
                setShouldAsk(false);
                sendQuestion(finalQuestion, true);
            } else if (!finalQuestion && shouldAsk) {
                setShouldAsk(false);
                setError(
                    "No voice detected. Please speak again."
                );
            }
        };

        try {
            speechRecognition.start();
        } catch (err) {
            setRecording(false);
            stopTimer();
            setShouldAsk(false);

            setError(
                "Could not start microphone. Please try again."
            );
        }
    }

    // Stop Recording
    function stopRecording() {
        setShouldAsk(true);
        stopTimer();

        if (recognition) {
            recognition.stop();
        }
    }

    // Mic Button
    function handleMic() {
        if (recording) {
            stopRecording();
        } else {
            if (busy || uploading) {
                return;
            }

            startRecording();
        }
    }

    // Speak AI Answer
    function speakAnswer(text) {
        if (!text) {
            return;
        }

        if (!("speechSynthesis" in window)) {
            setError(
                "Text-to-speech is not supported in this browser."
            );
            return;
        }

        window.speechSynthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(text);

        utterance.lang = "en-IN";
        utterance.rate = 0.95;
        utterance.pitch = 1;

        utterance.onstart = () => {
            setSpeaking(true);
        };

        utterance.onend = () => {
            setSpeaking(false);
        };

        utterance.onerror = () => {
            setSpeaking(false);
        };

        window.speechSynthesis.speak(utterance);
    }

    // Stop AI Voice
    function stopSpeaking() {
        window.speechSynthesis?.cancel();
        setSpeaking(false);
    }

    // Common API for Typed and Voice Questions
    async function sendQuestion(text, speak = false) {
        if (!text.trim() || busy) {
            return;
        }

        const q = text.trim();

        const attachedFiles = [...attachments];

        const documentIds = [
            doc,
            ...attachedFiles.map((item) => item.id)
        ].filter(Boolean);

        const uniqueDocumentIds = [
            ...new Set(documentIds)
        ];

        setQuestion("");
        setAttachments([]);
        setError("");

        setMessages((old) => [
            ...old,
            {
                role: "user",
                content: q,
                attachments: attachedFiles
            }
        ]);

        setBusy(true);

        try {
            const r = await api.post("/chats/chat", {
                question: q,
                chatId,
                documentIds: uniqueDocumentIds
            });

            const answer = cleanCitations(
                r.data.answer ||
                r.data.data?.answer ||
                ""
            );

            const newChatId =
                r.data.chatId ||
                r.data.data?.chatId;

            if (newChatId) {
                setChatId(newChatId);
            }

            setMessages((old) => [
                ...old,
                {
                    role: "assistant",
                    content: answer
                }
            ]);

            await loadHistory();

            if (speak && answer) {
                speakAnswer(answer);
            }
        } catch (err) {
            const message =
                err.response?.data?.message ||
                "Could not get an answer.";

            setError(message);

            setMessages((old) => [
                ...old,
                {
                    role: "assistant",
                    content: message
                }
            ]);
        } finally {
            setBusy(false);
        }
    }

    // Send Typed Question
    async function send(e) {
        e.preventDefault();

        if (
            !question.trim() ||
            busy ||
            uploading ||
            recording
        ) {
            return;
        }

        await sendQuestion(question);
    }

    // Reset Chat Input and Voice
    function resetVoice() {
        setShouldAsk(false);

        window.speechSynthesis?.cancel();

        if (recognition) {
            recognition.onend = null;
            recognition.stop();
            setRecognition(null);
        }

        stopTimer();

        setQuestion("");
        setError("");
        setSeconds(0);
        setRecording(false);
        setSpeaking(false);
    }

    return (
        <Protected>
            <AppShell>

                <div className="grid lg:grid-cols-[250px_1fr] gap-5">

                    {/* Sidebar */}

                    <aside className="panel h-fit">

                        <button
                            onClick={newChat}
                            className="primary w-full flex justify-center items-center gap-2"
                        >
                            <Plus size={18} />
                            New chat
                        </button>

                        <h2 className="font-bold mt-6 mb-3">
                            Previous chats
                        </h2>

                        <div className="space-y-2">

                            {history.map((chat) => (
                                <div
                                    key={chat._id}
                                    className={`flex items-center gap-2 rounded-xl p-2 ${
                                        chatId === chat._id
                                            ? "bg-indigo-50"
                                            : "hover:bg-slate-50"
                                    }`}
                                >

                                    <button
                                        onClick={() => openChat(chat._id)}
                                        className="text-left text-sm flex-1 truncate"
                                    >
                                        {chat.title || "New Chat"}
                                    </button>

                                    <button
                                        onClick={() => deleteChat(chat._id)}
                                        className="text-rose-500"
                                        title="Delete chat"
                                    >
                                        <Trash2 size={15} />
                                    </button>

                                </div>
                            ))}

                            {!history.length && (
                                <p className="text-xs text-slate-400">
                                    No previous chats.
                                </p>
                            )}

                        </div>

                    </aside>

                    {/* Main Chat */}

                    <section>

                        <div className="flex items-center gap-3">

                            <div className="p-3 rounded-xl bg-indigo-100 text-indigo-700">
                                <MessageCircle />
                            </div>

                            <div>
                                <h1 className="page-title">
                                    AI Study Tutor
                                </h1>

                                <p className="muted text-sm mt-1">
                                    Ask questions grounded in your uploaded PDFs.
                                </p>
                            </div>

                        </div>

                        <div className="panel mt-6 min-h-[75vh] flex flex-col">

                            {/* Document Selection */}

                            <div className="flex justify-end border-b pb-4">

                                <select
                                    className="field max-w-xs"
                                    value={doc}
                                    onChange={(e) => setDoc(e.target.value)}
                                    disabled={busy || recording}
                                >
                                    <option value="">
                                        All my documents
                                    </option>

                                    {docs.map((d) => (
                                        <option
                                            key={d._id}
                                            value={d._id}
                                        >
                                            {d.originalName}
                                        </option>
                                    ))}

                                </select>

                            </div>

                            {/* Messages */}

                            <div className="flex-1 space-y-6 py-6">

                                {!messages.length && (
                                    <div className="text-center py-24">

                                        <MessageCircle
                                            className="mx-auto text-indigo-300"
                                            size={48}
                                        />

                                        <h2 className="font-bold mt-4 text-xl">
                                            What are you studying today?
                                        </h2>

                                        <p className="muted text-sm mt-2">
                                            Choose a PDF, attach a file or ask using your voice.
                                        </p>

                                    </div>
                                )}

                                {messages.map((message, i) => (
                                    <div
                                        key={i}
                                        className={`flex ${
                                            message.role === "user"
                                                ? "justify-end"
                                                : "justify-start"
                                        }`}
                                    >

                                        <div
                                            className={`max-w-[90%] md:max-w-[80%] rounded-2xl p-4 ${
                                                message.role === "user"
                                                    ? "bg-indigo-600 text-white"
                                                    : "bg-slate-50 border border-slate-200"
                                            }`}
                                        >

                                            {/* Uploaded PDF Names */}

                                            {message.attachments?.length > 0 && (
                                                <div className="flex flex-wrap gap-2 mb-3">

                                                    {message.attachments.map((file) => (
                                                        <div
                                                            key={file.id}
                                                            className="flex items-center gap-2 bg-white/15 rounded-lg px-3 py-2 text-xs"
                                                        >
                                                            <FileText size={16} />

                                                            <span className="max-w-40 truncate">
                                                                {file.name}
                                                            </span>
                                                        </div>
                                                    ))}

                                                </div>
                                            )}

                                            <div
                                                className={`prose prose-sm max-w-none ${
                                                    message.role === "user"
                                                        ? "prose-invert"
                                                        : ""
                                                }`}
                                            >
                                                <ReactMarkdown>
                                                    {message.role === "assistant"
                                                        ? cleanCitations(message.content || "")
                                                        : message.content}
                                                </ReactMarkdown>
                                            </div>

                                        </div>

                                    </div>
                                ))}

                                {busy && (
                                    <div className="flex items-center gap-3 text-sm text-indigo-600">
                                        <Loader2
                                            size={18}
                                            className="animate-spin"
                                        />
                                        Reading your study material...
                                    </div>
                                )}

                                <div id="messages-end" />

                            </div>

                            {/* Error */}

                            {error && (
                                <div className="bg-rose-50 text-rose-600 rounded-xl p-3 text-sm mb-3 flex items-center justify-between gap-2">

                                    <span>{error}</span>

                                    <button
                                        type="button"
                                        onClick={() => setError("")}
                                    >
                                        <X size={16} />
                                    </button>

                                </div>
                            )}

                            {/* Recording Status */}

                            {recording && (
                                <div className="flex items-center gap-3 text-rose-600 text-sm mb-3">

                                    <span className="w-2.5 h-2.5 rounded-full bg-rose-600 animate-pulse" />

                                    <span className="font-semibold">
                                        Listening to you...
                                    </span>

                                    <span className="font-bold tabular-nums">
                                        {formatTime(seconds)}
                                    </span>

                                </div>
                            )}

                            {/* Speaking Status */}

                            {speaking && (
                                <div className="flex items-center justify-between bg-indigo-50 text-indigo-700 rounded-xl px-3 py-2 mb-3 text-sm">

                                    <div className="flex items-center gap-2">
                                        <Volume2 size={17} />
                                        AI is speaking...
                                    </div>

                                    <button
                                        type="button"
                                        onClick={stopSpeaking}
                                        className="flex items-center gap-1 text-rose-600 font-semibold"
                                    >
                                        <Square size={14} />
                                        Stop
                                    </button>

                                </div>
                            )}

                            {/* Chat Composer */}

                            <form
                                onSubmit={send}
                                className="border border-slate-200 rounded-2xl p-3 bg-white shadow-sm"
                            >

                                {/* Attached Files */}

                                {attachments.length > 0 && (
                                    <div className="flex flex-wrap gap-2 mb-3">

                                        {attachments.map((file) => (
                                            <div
                                                key={file.id}
                                                className="flex items-center gap-2 bg-indigo-50 border border-indigo-100 rounded-xl px-3 py-2 text-sm text-indigo-700"
                                            >
                                                <FileText size={17} />

                                                <span className="max-w-40 truncate">
                                                    {file.name}
                                                </span>

                                                <button
                                                    type="button"
                                                    onClick={() => removeAttachment(file.id)}
                                                    className="hover:text-rose-600"
                                                >
                                                    <X size={15} />
                                                </button>
                                            </div>
                                        ))}

                                    </div>
                                )}

                                {/* Input Row */}

                                <div className="flex items-end gap-2">

                                    {/* PDF Upload - No useRef */}

                                    <input
                                        id="chat-pdf-upload"
                                        type="file"
                                        accept=".pdf,application/pdf"
                                        multiple
                                        className="hidden"
                                        onChange={uploadFiles}
                                        disabled={uploading || busy || recording}
                                    />

                                    <label
                                        htmlFor="chat-pdf-upload"
                                        title="Upload PDF"
                                        className={`shrink-0 w-10 h-10 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-100 hover:text-indigo-600 cursor-pointer ${
                                            uploading || busy || recording
                                                ? "opacity-40 pointer-events-none"
                                                : ""
                                        }`}
                                    >
                                        {uploading ? (
                                            <Loader2
                                                size={20}
                                                className="animate-spin"
                                            />
                                        ) : (
                                            <Paperclip size={21} />
                                        )}
                                    </label>

                                    {/* Question Input */}

                                    <textarea
                                        className="flex-1 resize-none outline-none border-0 bg-transparent px-2 py-3 min-h-[45px] max-h-40 text-sm"
                                        placeholder={
                                            recording
                                                ? "Listening... Speak now"
                                                : "Ask a question for your PDF..."
                                        }
                                        value={question}
                                        rows={1}
                                        onChange={(e) => {
                                            setQuestion(e.target.value);
                                        }}
                                        onKeyDown={(e) => {
                                            if (
                                                e.key === "Enter" &&
                                                !e.shiftKey
                                            ) {
                                                e.preventDefault();

                                                if (
                                                    question.trim() &&
                                                    !busy &&
                                                    !uploading &&
                                                    !recording
                                                ) {
                                                    send(e);
                                                }
                                            }
                                        }}
                                    />

                                    {/* Right Voice Icon */}

                                    <button
                                        type="button"
                                        onClick={() => {
                                            if (speaking) {
                                                stopSpeaking();
                                            } else {
                                                handleMic();
                                            }
                                        }}
                                        disabled={busy || uploading}
                                        title={
                                            recording
                                                ? "Stop recording"
                                                : speaking
                                                    ? "Stop voice"
                                                    : "Start voice recording"
                                        }
                                        className={`shrink-0 w-10 h-10 rounded-full flex items-center justify-center transition ${
                                            recording
                                                ? "bg-rose-100 text-rose-600 animate-pulse"
                                                : speaking
                                                    ? "bg-indigo-100 text-indigo-600"
                                                    : "text-slate-500 hover:bg-slate-100 hover:text-indigo-600"
                                        } disabled:opacity-40`}
                                    >
                                        {recording || speaking ? (
                                            <Square size={17} />
                                        ) : (
                                            <Mic size={21} />
                                        )}
                                    </button>

                                    {/* Send Button */}

                                    <button
                                        type="submit"
                                        disabled={
                                            busy ||
                                            uploading ||
                                            recording ||
                                            !question.trim()
                                        }
                                        title="Send message"
                                        className="shrink-0 w-10 h-10 rounded-full bg-indigo-600 text-white flex items-center justify-center hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed"
                                    >
                                        {busy ? (
                                            <Loader2
                                                size={18}
                                                className="animate-spin"
                                            />
                                        ) : (
                                            <Send size={18} />
                                        )}
                                    </button>

                                </div>

                            </form>

                            <p className="text-center text-xs text-slate-400 mt-3">
                                AI can make mistakes. Verify important information from your study material.
                            </p>

                        </div>

                    </section>

                </div>

            </AppShell>
        </Protected>
    );
}
