import Project from "../models/Project.js";
import Task from "../models/Task.js";
import Membership from "../models/Membership.js";
import { createActivity } from "./activityService.js";


export const createProject = async ({
    name,
    description,
    organizationId,
    userId
}) => {


    const project = await Project.create({

        name,

        description,

        organization:
            organizationId,

        createdBy:
            userId

    });



    await createActivity({

        organizationId,

        userId,

        action: "created",

        entityType: "project",

        entityId:
            project._id,

        description:
            `Created project "${project.name}"`

    });



    return project;

};

export const getOrganizationProjects = async (
    organizationId
) => {

    const projects = await Project.find({
        organization: organizationId
    })
        .populate({
            path: "createdBy",
            select: "name email avatar"
        });


    return projects;

};

export const getOrganizationProjectRoster = async (organizationId) => {
    const projects = await Project.find({
        organization: organizationId
    })
        .select("name description members")
        .lean();

    if (projects.length === 0) return [];

    const projectIds = projects.map((project) => project._id);
    const assignments = await Task.find({
        project: { $in: projectIds },
        assignedTo: { $ne: null }
    })
        .select("project assignedTo")
        .populate({
            path: "assignedTo",
            select: "name email"
        })
        .lean();

    const userIds = new Set();
    const assignedByProject = new Map();
    for (const assignment of assignments) {
        const user = assignment.assignedTo;
        if (!user?._id) continue;
        const userId = user._id.toString();
        const projectId = assignment.project.toString();
        userIds.add(userId);
        if (!assignedByProject.has(projectId)) assignedByProject.set(projectId, new Set());
        assignedByProject.get(projectId).add(userId);
    }

    for (const project of projects) {
        for (const userId of project.members || []) userIds.add(userId.toString());
    }

    const memberships = await Membership.find({
        organization: organizationId,
        user: { $in: [...userIds] }
    })
        .populate({
            path: "user",
            select: "name email"
        })
        .populate({
            path: "invitedBy",
            select: "name email"
        })
        .lean();
    const membershipByUser = new Map(
        memberships
            .filter((membership) => membership.user?._id)
            .map((membership) => [membership.user._id.toString(), membership])
    );

    return projects.map((project) => {
        const enrolledIds = new Set((project.members || []).map((userId) => userId.toString()));
        const assignedIds = assignedByProject.get(project._id.toString()) || new Set();
        const rosterIds = new Set([...enrolledIds, ...assignedIds]);

        return {
            _id: project._id,
            name: project.name,
            description: project.description,
            members: [...rosterIds]
                .map((userId) => {
                    const membership = membershipByUser.get(userId);
                    if (!membership) return null;
                    return {
                        user: membership.user,
                        role: membership.role,
                        invitedBy: membership.invitedBy || null,
                        isEnrolled: enrolledIds.has(userId),
                        hasAssignedTasks: assignedIds.has(userId)
                    };
                })
                .filter(Boolean)
                .sort((left, right) => left.user.name.localeCompare(right.user.name))
        };
    });
};

export const updateProjectMembers = async ({
    projectId,
    memberIds
}) => {
    const project = await Project.findById(projectId);

    if (!project) {
        throw new Error("Project not found");
    }

    const memberships = await Membership.find({
        organization: project.organization,
        user: { $in: memberIds }
    }).select("user");

    if (memberships.length !== memberIds.length) {
        throw new Error("All project members must belong to this organization");
    }

    project.members = memberIds;
    await project.save();
    return project;
};

export const updateProject = async ({
    projectId,
    data
}) => {


    const project = await Project.findById(
        projectId
    );


    if (!project) {

        throw new Error(
            "Project not found"
        );

    }


    Object.assign(
        project,
        data
    );


    await project.save();


    return project;

};

export const deleteProject = async (
    projectId
) => {

    const project = await Project.findById(
        projectId
    );


    if (!project) {

        throw new Error(
            "Project not found"
        );

    }


    await Project.deleteOne({
        _id: projectId
    });


    return true;

};