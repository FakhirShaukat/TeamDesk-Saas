import express from "express";

import {
    createTaskController, getTasksController, assignTaskController, updateTaskController, deleteTaskController,
    getAssignedTasksController, updateAssignedTaskStatusController
} from "../controllers/taskController.js";

import protect from "../middleware/authMiddleware.js";

import {
    checkProjectPermission
} from "../middleware/projectMiddleware.js";

import {
    checkTaskPermission
} from "../middleware/taskMiddleware.js"
import { checkOrgMembership } from "../middleware/orgMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";

const router = express.Router();



router.post(

    "/projects/:projectId/tasks",

    protect,

    checkProjectPermission(
        "owner",
        "admin"
    ),

    createTaskController

);

router.get(
    "/projects/:projectId/tasks",

    protect,

    checkProjectPermission(
        "owner",
        "admin"
    ),

    getTasksController

)

router.get(
    "/orgs/:orgId/tasks/assigned",
    protect,
    checkOrgMembership,
    getAssignedTasksController
);

router.patch(

    "/tasks/:taskId/assign",

    protect,

    checkTaskPermission("owner", "admin"),

    assignTaskController

);

router.patch(
    "/tasks/:taskId/status",
    protect,
    checkTaskPermission(),
    updateAssignedTaskStatusController
);

router.patch(

    "/tasks/:taskId",

    protect,

    checkTaskPermission(
        "owner",
        "admin"
    ),

    updateTaskController

);

router.delete(

    "/tasks/:taskId",

    protect,

    checkTaskPermission(
        "owner",
        "admin"
    ),

    deleteTaskController

);

export default router;