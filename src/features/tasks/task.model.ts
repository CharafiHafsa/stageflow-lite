import { Schema, model, models, Model } from "mongoose";
import type { Task } from "./task.types";

const taskSchema = new Schema<Task>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 150,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 2000,
    },
    internshipId: {
      type: Schema.Types.ObjectId,
      ref: "Internship",
      required: true,
    },
    internId: {
      type: Schema.Types.ObjectId,
      ref: "Intern",
      required: true,
    },
    priority: {
      type: String,
      enum: ["LOW", "MEDIUM", "HIGH"],
      default: "MEDIUM",
    },
    status: {
      type: String,
      enum: ["TODO", "IN_PROGRESS", "COMPLETED"],
      default: "TODO",
    },
    dueDate: {
      type: Date,
    },
  },
  { timestamps: true }
);

const TaskModel: Model<Task> =
  (models.Task as Model<Task> | undefined) ??
  model<Task>("Task", taskSchema);

export default TaskModel;