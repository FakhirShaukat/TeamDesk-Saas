import { z } from "zod";


export const createProjectSchema = z.object({

    name:z.string()
        .min(3),

    description:z.string()
        .optional()

});

export const updateProjectSchema = z.object({

    name: z.string()
        .min(3)
        .optional(),

    description: z.string()
        .optional(),

    status: z.enum([
        "active",
        "completed",
        "archived"
    ])
    .optional()

});

export const updateProjectMembersSchema = z.object({
    memberIds: z.array(
        z.string().regex(/^[0-9a-f]{24}$/i, "Invalid member ID")
    ).refine(
        (memberIds) => new Set(memberIds).size === memberIds.length,
        "Project member IDs must be unique"
    )
}).strict();