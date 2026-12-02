import  { Schema, model, models, Model } from "mongoose";
import type { Intern } from "./intern.types";

const internSchema = new Schema<Intern>({
    firstName:{
        type:String,
        required: true,
        trim:true,
        minlenght: 2,
        maxlength: 50,
    },

    lastName: {
        type:String,
        required:true,
        trim:true,
        minlength:2,
        maxlength: 50,
    },

    email:{
        type: String,
        required: true,
        unique: true,
        lowercase:true,
        trim:true,
    },

    phone:{
        type:String,
        trim:true,
    },

    department:{
        type:String,
        trim:true,

    },

    university:{
        type:String,
        trim:true,
    },

    status:{
        type:String,
        enum:["ACTIVE", "INACTIVE"],
        default:"ACTIVE",
    },


},
{
    timestamps: true,
}
);

const InternModel: Model<Intern> = (models.Intern as Model<Intern> | undefined) ??
    model<Intern>("Intern", internSchema);

    export default InternModel;
