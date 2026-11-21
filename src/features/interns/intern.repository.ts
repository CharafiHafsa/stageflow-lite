import InternModel from "./intern.model";
import type {Intern} from "./intern.types";
import type{
    CreateInternInput,
    UpdateInternInput,
} from "./intern.schema"
import type { HydratedDocument } from "mongoose";

type InternDocument = HydratedDocument<Intern>;

export const internRepository ={
    findAll(){
        return InternModel.find()
        .sort({ createdAt: -1})
        .exec();
    },

    findById(id: string){
        return InternModel.findById(id).exec();
    },

    findByEmail(email:string){
        return InternModel.findOne({email}).exec();
    },

    update(id: string, data:UpdateInternInput){
        return InternModel.findByIdAndUpdate(
            id,
            {$set: data},
            {
                new: true,
                runValidators:true,
            }
        ). exec();
    },

    async create(data: CreateInternInput): Promise<InternDocument>{
        return InternModel.create(data);

    },

    deactivate(id: string){
        return InternModel.findByIdAndUpdate(
            id,
            {
                status:"INACTIVE"
            },
            {
                new: true,
                runValidators:true,
            }
        ).exec();
    },
};