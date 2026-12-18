import express from "express";

import {
    getActivities
} from "../controllers/activityController.js";

import protect from "../middleware/authMiddleware.js";

import {
    checkOrgMembership
} from "../middleware/orgMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";


const router = express.Router();



router.get(

    "/orgs/:orgId/activity",

    protect,

    checkOrgMembership,

    authorizeRoles("owner", "admin"),

    getActivities

);



export default router;