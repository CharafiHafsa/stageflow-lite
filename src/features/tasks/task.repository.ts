import TaskModel from "./task.model";
import type { CreateTaskInput, UpdateTaskInput } from "./task.schema";

export const taskRepository = {
  findAll() {
    return TaskModel.find()
      .sort({ createdAt: -1 })
      .exec();
  },

  findById(id: string) {
    return TaskModel.findById(id).exec();
  },

  findByIntern(internId: string) {
    return TaskModel.find({ internId })
      .sort({ createdAt: -1 })
      .exec();
  },

  findByInternship(internshipId: string) {
    return TaskModel.find({ internshipId })
      .sort({ createdAt: -1 })
      .exec();
  },

  create(data: CreateTaskInput) {
    return TaskModel.create(data);
  },

  update(id: string, data: UpdateTaskInput) {
    return TaskModel.findByIdAndUpdate(
      id,
      { $set: data },
      { new: true, runValidators: true }
    ).exec();
  },

  delete(id: string) {
    return TaskModel.findByIdAndDelete(id).exec();
  },
};