
const express = require("express");

const { PlanController } = require("../controllers/PlanController");
const { verifyToken } = require("../middleware/auth");

const planRoutes = express.Router();

planRoutes.use(verifyToken);

// http://localhost:4000/api/plans/generate
planRoutes.post("/generate", PlanController.generate);

// http://localhost:4000/api/plans/view
planRoutes.get("/view", PlanController.view);

// http://localhost:4000/api/plans/TASK_ID
planRoutes.patch("/:id", PlanController.update);

// http://localhost:4000/api/plans/TASK_ID
planRoutes.delete("/:id", PlanController.remove);

module.exports = { planRoutes };
