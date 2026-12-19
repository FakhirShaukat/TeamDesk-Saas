import mongoose from "mongoose";


const membershipSchema = new mongoose.Schema(
{

    user:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true
    },


    organization:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Organization",
        required:true
    },

    invitedBy:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        default:null
    },


    role:{
        type:String,
        enum:[
            "owner",
            "admin",
            "member"
        ],
        default:"member"
    }

},
{
    timestamps:true
});


// Prevent duplicate membership
membershipSchema.index(
    {
        user:1,
        organization:1
    },
    {
        unique:true
    }
);


const Membership = mongoose.model(
    "Membership",
    membershipSchema
);


export default Membership;