import Task from "../models/Task.js";
import Membership from "../models/Membership.js";
import { createActivity } from "./activityService.js"


export const createTask = async ({
    title,
    description,
    projectId,
    organizationId,
    userId,
    assignedTo,
    priority,
    dueDate
}) => {

    const task = await Task.create({
        title,
        description,
        project: projectId,
        organization: organizationId,
        createdBy: userId,
        assignedTo: assignedTo || null,
        priority,
        dueDate: dueDate || null
    });

    await createActivity({
        organizationId,
        userId,
        action: "created",
        entityType: "task",
        entityId: task._id,
        description: `Created task "${task.title}"`
    });

    return task;

};

export const getProjectTasks = async (projectId) => {

    const tasks = await Task.find({
        project: projectId
    })
        .populate({
            path: "createdBy",
            select: "name email avatar"
        })
        .populate({
            path: "assignedTo",
            select: "name email avatar"
        });


    return tasks;

};

export const getAssignedTasks = async ({ organizationId, userId }) => {
    const membership = await Membership.findOne({
        organization: organizationId,
        user: userId
    })
        .populate({
            path: "invitedBy",
            select: "name email"
        })
        .populate({
            path: "organization",
            select: "name owner",
            populate: {
                path: "owner",
                select: "name email"
            }
        });

    if (!membership || membership.role !== "member") {
        return {
            invitedBy: null,
            tasks: []
        };
    }

    const tasks = await Task.find({
        organization: organizationId,
        assignedTo: userId
    })
        .select("title description status dueDate project createdAt updatedAt")
        .populate({
            path: "project",
            select: "name"
        })
        .sort({ dueDate: 1, createdAt: -1 });

    return {
        invitedBy: membership.invitedBy || membership.organization?.owner || null,
        tasks
    };
};

export const updateAssignedTaskStatus = async ({
    taskId,
    organizationId,
    userId,
    status
}) => {
    const task = await Task.findOne({
        _id: taskId,
        organization: organizationId,
        assignedTo: userId
    });

    if (!task) return null;

    task.status = status;
    await task.save();
    await createActivity({
        organizationId,
        userId,
        action: "updated",
        entityType: "task",
        entityId: task._id,
        description: `Updated status of task "${task.title}"`
    });

    return task;
};

export const assignTask = async ({
    taskId,
    assignedTo,
    actorId,
    organizationId
}) => {


    const task = await Task.findById(taskId);


    if (!task) {

        throw new Error(
            "Task not found"
        );

    }


    const membership =
        await Membership.findOne({

            user: assignedTo,

            organization: organizationId

        });


    if (!membership) {

        throw new Error(
            "User is not a member of this organization"
        );

    }


    task.assignedTo = assignedTo;


    await task.save();
    await createActivity({

        organizationId: task.organization,

        userId: actorId,

        action: "assigned",

        entityType: "task",

        entityId: task._id,

        description: `Assigned task "${task.title}"`

    });


    return task;

};

export const updateTask = async ({
    taskId,
    updates,
    userId
}) => {


    const task = await Task.findById(
        taskId
    );


    if (!task) {

        throw new Error(
            "Task not found"
        );

    }


    Object.assign(
        task,
        updates
    );


    await task.save();
    await createActivity({

        organizationId: task.organization,

        userId,

        action: "updated",

        entityType: "task",

        entityId: task._id,

        description: `Updated task "${task.title}"`

    });


    return task;

};

export const deleteTask = async (taskId, userId) => {


    const task = await Task.findById(
        taskId
    );


    if (!task) {

        throw new Error(
            "Task not found"
        );

    }

    await createActivity({

        organizationId: task.organization,

        userId,

        action: "deleted",

        entityType: "task",

        entityId: task._id,

        description: `Deleted task "${task.title}"`

    });


    await Task.deleteOne({
        _id: taskId
    });


    return true;

};