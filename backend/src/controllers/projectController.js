import {
    createProject,
    getOrganizationProjects,
    getOrganizationProjectRoster,
    updateProject,
    updateProjectMembers,
    deleteProject
} from "../services/projectService.js";
import {
    createProjectSchema,
    updateProjectSchema,
    updateProjectMembersSchema
} from "../validators/projectValidator.js";



export const createProjectController = async (
    req,
    res
) => {


    try {


        const validatedData =
            createProjectSchema.parse(
                req.body
            );


        const project =
            await createProject({

                name:
                    validatedData.name,

                description:
                    validatedData.description,

                organizationId:
                    req.params.orgId,

                userId:
                    req.user._id

            });



        res.status(201).json({

            success: true,

            message:
                "Project created successfully",

            data: project

        });



    } catch (error) {


        res.status(400).json({

            success: false,

            message: error.message

        });

    }

};

export const getProjectsController = async (
    req,
    res
) => {

    try {

        const projects =
            await getOrganizationProjects(
                req.params.orgId
            );


        res.status(200).json({

            success: true,

            data: projects

        });


    } catch (error) {

        res.status(500).json({

            success: false,

            message: error.message

        });

    }

};

export const getProjectRosterController = async (req, res) => {
    try {
        const projects = await getOrganizationProjectRoster(req.params.orgId);
        res.status(200).json({
            success: true,
            data: projects
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const updateProjectMembersController = async (req, res) => {
    try {
        const { memberIds } = updateProjectMembersSchema.parse(req.body);
        const project = await updateProjectMembers({
            projectId: req.project._id,
            memberIds
        });
        res.status(200).json({
            success: true,
            message: "Project members updated successfully",
            data: project
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

export const updateProjectController = async (
    req,
    res
) => {


    try {


        const validatedData =
            updateProjectSchema.parse(
                req.body
            );


        const project =
            await updateProject({

                projectId:
                    req.params.projectId,

                data:
                    validatedData

            });



        res.status(200).json({

            success: true,

            message:
                "Project updated successfully",

            data: project

        });



    } catch (error) {


        res.status(400).json({

            success: false,

            message: error.message

        });

    }

};

export const deleteProjectController = async(
    req,
    res
)=>{

    try{


        await deleteProject(
            req.params.projectId
        );


        res.status(200).json({

            success:true,

            message:
            "Project deleted successfully"

        });


    }catch(error){

        res.status(400).json({

            success:false,

            message:error.message

        });

    }

};