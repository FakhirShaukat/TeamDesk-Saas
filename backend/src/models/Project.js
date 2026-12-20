import mongoose from "mongoose";


const projectSchema = new mongoose.Schema(
{

    name:{
        type:String,
        required:true,
        trim:true
    },


    description:{
        type:String,
        default:""
    },


    organization:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Organization",
        required:true
    },


    createdBy:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true
    },

    members: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    }],


    status:{
        type:String,
        enum:[
            "active",
            "completed",
            "archived"
        ],
        default:"active"
    }


},
{
    timestamps:true
});


const Project = mongoose.model(
    "Project",
    projectSchema
);


export default Project;