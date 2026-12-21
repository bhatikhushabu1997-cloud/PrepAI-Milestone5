
"use client";

import { useEffect, useState } from "react";

import AppShell from "../../components/AppShell";
import Protected from "../../components/Protected";
import api from "../../lib/api";

import {
    CheckCircle2,
    CalendarDays,
    Trash2,
    Pencil,
    X,
    Plus,
    Save
} from "lucide-react";

import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function Planner() {
    const [tasks, setTasks] = useState([]);

    const [goal, setGoal] = useState("");
    const [days, setDays] = useState(7);

    const [editingTask, setEditingTask] = useState(null);
    const [editDescription, setEditDescription] = useState("");

    const [busy, setBusy] = useState(false);
    const [deletingId, setDeletingId] = useState(null);
    const [error, setError] = useState("");

    // Load Study Tasks
    async function load() {
        try {
            const r = await api.get("/plans/view");
            setTasks(r.data.data || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Could not load study tasks"
            );
        }
    }

    useEffect(() => {
        load();
    }, []);

    // Generate New Plan OR Update Existing Task
    async function generate(e) {
        e.preventDefault();

        if (!goal.trim()) {
            toast.error("Please enter your study goal");
            return;
        }

        setBusy(true);
        setError("");

        try {
            if (editingTask) {
                await api.patch(`/plans/${editingTask._id}`, {
                    title: goal.trim(),
                    description: editDescription.trim()
                });

                toast.success("Study plan updated successfully!");
            } else {
                await api.post("/plans/generate", {
                    goal: goal.trim(),
                    days
                });

                toast.success("Study plan generated successfully!");
            }

            setGoal("");
            setEditDescription("");
            setEditingTask(null);

            await load();
        } catch (err) {
            toast.error(
                err.response?.data?.message ||
                "Could not generate study plan"
            );
        } finally {
            setBusy(false);
        }
    }

    // Edit Task
    function editTask(task) {
        setEditingTask(task);
        setGoal(task.title || "");
        setEditDescription(task.description || "");
        setError("");

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    }

    // Cancel Editing
    function cancelEdit() {
        setEditingTask(null);
        setGoal("");
        setEditDescription("");
    }

    // Complete or Pending Task
    async function toggle(task) {
        try {
            await api.patch(`/plans/${task._id}`, {
                status: task.status === "completed"
                    ? "pending"
                    : "completed"
            });

            toast.success(
                task.status === "completed"
                    ? "Task marked as pending"
                    : "Task completed successfully!"
            );

            await load();
        } catch (err) {
            toast.error(
                err.response?.data?.message ||
                "Could not update task"
            );
        }
    }

    // Delete Task Directly Without Confirmation
    async function remove(id) {
        if (deletingId) return;

        setDeletingId(id);

        try {
            await api.delete(`/plans/${id}`);

            setTasks((prev) =>
                prev.filter((task) => task._id !== id)
            );

            if (editingTask?._id === id) {
                cancelEdit();
            }

            toast.success("Study task deleted successfully!");
        } catch (err) {
            toast.error(
                err.response?.data?.message ||
                "Could not delete task"
            );
        } finally {
            setDeletingId(null);
        }
    }

    return (
        <Protected>
            <AppShell>

                <ToastContainer
                    position="top-right"
                    autoClose={2500}
                    theme="colored"
                />

                <h1 className="page-title">
                    AI Study Planner
                </h1>

                <p className="muted mt-2">
                    Turn your exam goal into a practical daily schedule.
                </p>

                {/* Study Goal Form */}

                <form
                    onSubmit={generate}
                    className="panel mt-6 space-y-4"
                >
                    <div className="flex items-center justify-between gap-2">

                        <h2 className="font-bold text-lg">
                            {editingTask
                                ? "Edit Study Task"
                                : "Your Study Goal"}
                        </h2>

                        {editingTask && (
                            <button
                                type="button"
                                onClick={cancelEdit}
                                className="text-sm text-rose-600 flex items-center gap-1"
                            >
                                <X size={16} />
                                Cancel Edit
                            </button>
                        )}

                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-2">
                            Study Goal
                        </label>

                        <textarea
                            className="field w-full min-h-24"
                            value={goal}
                            onChange={(e) => setGoal(e.target.value)}
                            placeholder="Example: Prepare for IBPS PO Banking Awareness and Reasoning"
                            required
                        />
                    </div>

                    {editingTask && (
                        <div>
                            <label className="block text-sm font-medium mb-2">
                                Task Description
                            </label>

                            <textarea
                                className="field w-full min-h-20"
                                value={editDescription}
                                onChange={(e) => setEditDescription(e.target.value)}
                                placeholder="Edit task description"
                            />
                        </div>
                    )}

                    {!editingTask && (
                        <div>
                            <label className="block text-sm font-medium mb-2">
                                Plan Duration
                            </label>

                            <select
                                className="field w-full"
                                value={days}
                                onChange={(e) => setDays(Number(e.target.value))}
                            >
                                {[3, 5, 7, 10, 14, 21, 30].map((n) => (
                                    <option key={n} value={n}>
                                        {n} days
                                    </option>
                                ))}
                            </select>
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={busy}
                        className="primary flex items-center justify-center gap-2"
                    >
                        {busy ? (
                            "Please wait..."
                        ) : editingTask ? (
                            <>
                                <Save size={18} />
                                Update Study Plan
                            </>
                        ) : (
                            <>
                                <Plus size={18} />
                                Generate Plan
                            </>
                        )}
                    </button>
                </form>

                {error && (
                    <p className="text-rose-600 mt-3 text-sm">
                        {error}
                    </p>
                )}

                {/* Study Schedule */}

                <div className="panel mt-6">

                    <h2 className="font-bold text-lg mb-4 flex gap-2 items-center">
                        <CalendarDays className="text-indigo-600" />
                        Your Schedule
                    </h2>

                    {tasks.map((task) => (
                        <div
                            key={task._id}
                            className="flex gap-3 items-start py-4 border-b last:border-0"
                        >

                            <button
                                type="button"
                                onClick={() => toggle(task)}
                                className={
                                    task.status === "completed"
                                        ? "text-emerald-600"
                                        : "text-slate-300"
                                }
                                title="Mark task complete"
                            >
                                <CheckCircle2 size={22} />
                            </button>

                            <div className="flex-1 min-w-0">

                                <p className={`font-semibold ${
                                    task.status === "completed"
                                        ? "line-through text-slate-400"
                                        : ""
                                }`}>
                                    {task.title}
                                </p>

                                <p className="text-sm text-slate-500 mt-1">
                                    {task.description}
                                </p>

                                <p className="text-xs text-indigo-600 mt-2">
                                    {task.dueDate
                                        ? new Date(task.dueDate).toLocaleDateString()
                                        : "No due date"}
                                    {" · "}
                                    {task.priority} priority
                                </p>

                            </div>

                            {/* Edit Button */}

                            <button
                                type="button"
                                onClick={() => editTask(task)}
                                className="text-indigo-600 hover:text-indigo-800"
                                title="Edit task"
                            >
                                <Pencil size={18} />
                            </button>

                            {/* Delete Button */}

                            <button
                                type="button"
                                onClick={() => remove(task._id)}
                                disabled={deletingId === task._id}
                                className="text-rose-500 hover:text-rose-700 disabled:opacity-50"
                                title="Delete task"
                            >
                                <Trash2 size={18} />
                            </button>

                        </div>
                    ))}

                    {!tasks.length && (
                        <p className="muted text-center py-8">
                            No tasks yet. Generate your first AI study plan.
                        </p>
                    )}

                </div>

            </AppShell>
        </Protected>
    );
}
