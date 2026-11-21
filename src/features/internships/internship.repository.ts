import InternshipModel from "./internship.model";
import type {
  CreateInternshipInput,
  UpdateInternshipInput,
} from "./internship.schema";

export const internshipRepository = {
  findAll() {
    return InternshipModel.find()
      .sort({ createdAt: -1 })
      .exec();
  },

  findById(id: string) {
    return InternshipModel.findById(id).exec();
  },

  create(data: CreateInternshipInput) {
    return InternshipModel.create({
      ...data,
      interns: data.internIds,
    });
  },

  update(id: string, data: UpdateInternshipInput) {
    const { internIds, ...fields } = data;

    return InternshipModel.findByIdAndUpdate(
      id,
      {
        $set: {
          ...fields,
          ...(internIds !== undefined ? { interns: internIds } : {}),
        },
      },
      { new: true, runValidators: true }
    ).exec();
  },

  delete(id: string) {
    return InternshipModel.findByIdAndDelete(id).exec();
  },
};