import Task from "../models/Task.js";
import Membership from "../models/Membership.js";


export const checkTaskPermission = (...allowedRoles)=>{

    return async(req,res,next)=>{

        try{

            const task =
                await Task.findById(
                    req.params.taskId
                );


            if(!task){

                return res.status(404).json({
                    success:false,
                    message:"Task not found"
                });

            }


            req.task = task;

            const membership = await Membership.findOne({
                user: req.user._id,
                organization: task.organization
            });

            if (!membership) {
                return res.status(403).json({
                    success: false,
                    message: "You are not a member of this organization"
                });
            }

            if (allowedRoles.length && !allowedRoles.includes(membership.role)) {
                return res.status(403).json({
                    success: false,
                    message: "You do not have permission for this action"
                });
            }

            req.membership = membership;

            next();


        }catch(error){

            res.status(500).json({
                success:false,
                message:error.message
            });

        }

    };

};