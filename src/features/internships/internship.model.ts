import { Schema, model, models, Model } from "mongoose";
import type { Internship } from "./internship.types";

const internshipSchema = new Schema<Internship>(
  {
    title: { type: String, required: true, trim: true },
    company: { type: String, required: true, trim: true },
    description: { type: String, trim: true },

    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },

    supervisorName: { type: String, required: true, trim: true },
    supervisorEmail: { type: String, required: true, trim: true, lowercase: true },

    interns: [
      {
        type: Schema.Types.ObjectId,
        ref: "Intern",
      },
    ],

    status: {
      type: String,
      enum: ["PLANNED", "ACTIVE", "COMPLETED"],
      default: "PLANNED",
    },
  },
  { timestamps: true }
);

const InternshipModel: Model<Internship> =
  (models.Internship as Model<Internship> | undefined) ??
  model<Internship>("Internship", internshipSchema);

export default InternshipModel;