import type { Types } from "mongoose";

export type TaskStatus = "TODO" | "IN_PROGRESS" | "COMPLETED";
export type TaskPriority = "LOW" | "MEDIUM" | "HIGH";

export interface Task {
  title: string;
  description?: string;
  internshipId: Types.ObjectId;
  internId: Types.ObjectId;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface TaskResponse {
  id: string;
  title: string;
  description?: string;
  internshipId: string;
  internId: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}