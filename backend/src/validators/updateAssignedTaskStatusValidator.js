import { z } from "zod";

export const updateAssignedTaskStatusSchema = z.object({
    status: z.enum([
        "todo",
        "in-progress",
        "completed"
    ])
}).strict();
