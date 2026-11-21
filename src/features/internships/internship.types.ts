import type { Types } from "mongoose";

export type InternshipStatus = "PLANNED" | "ACTIVE" | "COMPLETED";

export interface Internship {
  title: string;
  company: string;
  description?: string;
  startDate: Date;
  endDate: Date;
  supervisorName: string;
  supervisorEmail: string;
  interns: Types.ObjectId[];
  status: InternshipStatus;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface InternshipResponse {
  id: string;
  title: string;
  company: string;
  description?: string;
  startDate: Date;
  endDate: Date;
  supervisorName: string;
  supervisorEmail: string;
  internIds: string[];
  status: InternshipStatus;
  createdAt?: Date;
  updatedAt?: Date;
}