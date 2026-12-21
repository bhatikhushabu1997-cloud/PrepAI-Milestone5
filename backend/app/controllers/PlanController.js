
const { StudyTaskModel } = require("../models/StudyTask");
const { askAI, parseJSON } = require("../services/aiService");

const PlanController = {

    generate: async (req, res) => {

        try {

            const { goal, days = 7 } = req.body;

            if (!goal || !goal.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Study goal required"
                });
            }

            const duration = Math.min(
                Math.max(Number(days) || 7, 1),
                30
            );

            const raw = await askAI([
                {
                    role: "system",
                    content: "You are a study planning agent. Create realistic dated daily tasks. Return JSON {tasks:[{title,description,dueDate ISO date,priority}]}. Priority must be lowercase only: low, medium, or high."
                },
                {
                    role: "user",
                    content: `Goal: ${goal}. Plan duration: ${duration} days. Start from today.`
                }
            ], true);

            const parsedData = parseJSON(raw);

            // Check AI response
            if (
                !parsedData ||
                !Array.isArray(parsedData.tasks) ||
                parsedData.tasks.length === 0
            ) {
                return res.status(500).json({
                    success: false,
                    message: "AI could not generate a valid study plan"
                });
            }

            // Normalize and validate AI tasks
            const normalizedTasks = parsedData.tasks.map(task => {

                const priority = String(
                    task.priority || "medium"
                ).toLowerCase().trim();

                return {
                    title: String(task.title || "").trim(),

                    description: String(
                        task.description || ""
                    ).trim(),

                    dueDate: task.dueDate,

                    priority: ["low", "medium", "high"].includes(priority)
                        ? priority
                        : "medium"
                };

            });

            // Validate required fields
            const validTasks = normalizedTasks.filter(task => {

                return (
                    task.title &&
                    task.description &&
                    task.dueDate &&
                    !isNaN(new Date(task.dueDate).getTime())
                );

            });

            if (validTasks.length === 0) {
                return res.status(500).json({
                    success: false,
                    message: "AI generated invalid study tasks"
                });
            }

            // Save tasks in MongoDB
            const tasks = await StudyTaskModel.insertMany(
                validTasks.map(task => ({

                    ...task,

                    user: req.user.id,

                    dueDate: new Date(task.dueDate),

                    source: "AI Agent"

                }))
            );

            res.status(201).json({
                success: true,
                data: tasks,
                toolCalls: [
                    {
                        tool: "create_study_task",
                        arguments: {
                            count: tasks.length,
                            goal
                        }
                    }
                ]

            });

        } catch (error) {
            res.status(500).json({
                success: false,
                message: error.message
            });
        }
    },

    view: async (req, res) => {
        try {
            const data = await StudyTaskModel.find({
                user: req.user.id
            }).sort({ dueDate: 1 });
            res.json({
                success: true,
                data
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: error.message
            });
        }
    },

    update: async (req, res) => {
        try {
            const allowed = {};
            ["title", "description", "dueDate", "status", "priority"].forEach(key => {
                if (req.body[key] !== undefined) {
                    allowed[key] = req.body[key];
                }
            });

            // Normalize priority
            if (allowed.priority !== undefined) {
                const priority = String(
                    allowed.priority
                ).toLowerCase().trim();

                if (!["low", "medium", "high"].includes(priority)) {
                    return res.status(400).json({
                        success: false,
                        message: "Priority must be low, medium, or high"
                    });
                }

                allowed.priority = priority;
            }

            // Check empty update
            if (Object.keys(allowed).length === 0) {
                return res.status(400).json({
                    success: false,
                    message: "Please provide data to update"
                });
            }

            const data = await StudyTaskModel.findOneAndUpdate(
                {
                    _id: req.params.id,
                    user: req.user.id
                },
                allowed,
                {
                    new: true,
                    runValidators: true
                }
            );

            if (!data) {
                return res.status(404).json({
                    success: false,
                    message: "Task not found"
                });
            }

            res.json({
                success: true,
                data
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: error.message
            });
        }
    },

    remove: async (req, res) => {
        try {
            const data = await StudyTaskModel.findOneAndDelete({
                _id: req.params.id,
                user: req.user.id
            });
            if (!data) {
                return res.status(404).json({
                    success: false,
                    message: "Task not found"
                });
            }
            res.json({
                success: true,
                message: "Task deleted"
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }
};

module.exports = { PlanController };
