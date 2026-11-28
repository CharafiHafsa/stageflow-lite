import mongoose from "mongoose";

import { taskRepository } from "./task.repository";
import InternModel from "@/features/interns/intern.model";
import InternshipModel from "@/features/internships/internship.model";

import type {
  CreateTaskInput,
  UpdateTaskInput,
} from "./task.schema";

import type { TaskResponse } from "./task.types";

export class TaskServiceError extends Error {
  constructor(
    message: string,
    public statusCode: number,
    public code: string
  ) {
    super(message);
    this.name = "TaskServiceError";
  }
}

type TaskDocument = Awaited<
  ReturnType<typeof taskRepository.findAll>
>[number];

function serializeTask(task: TaskDocument): TaskResponse {
  return {
    id: task._id.toString(),
    title: task.title,
    description: task.description,
    internshipId: task.internshipId.toString(),
    internId: task.internId.toString(),
    priority: task.priority,
    status: task.status,
    dueDate: task.dueDate,
    createdAt: task.createdAt,
    updatedAt: task.updatedAt,
  };
}

async function validateReferences(
  internshipId: string,
  internId: string
) {
  if (
    !mongoose.isValidObjectId(internshipId) ||
    !mongoose.isValidObjectId(internId)
  ) {
    throw new TaskServiceError(
      "Invalid internship or intern ID",
      400,
      "INVALID_REFERENCE_ID"
    );
  }

  const [internship, intern] = await Promise.all([
    InternshipModel.findById(internshipId),
    InternModel.findById(internId),
  ]);

  if (!internship) {
    throw new TaskServiceError(
      "Internship not found",
      404,
      "INTERNSHIP_NOT_FOUND"
    );
  }

  if (!intern) {
    throw new TaskServiceError(
      "Intern not found",
      404,
      "INTERN_NOT_FOUND"
    );
  }
}

export const taskService = {
  async getAll(): Promise<TaskResponse[]> {
    const tasks = await taskRepository.findAll();
    return tasks.map(serializeTask);
  },

  async getById(id: string): Promise<TaskResponse> {
    const task = await taskRepository.findById(id);

    if (!task) {
      throw new TaskServiceError(
        "Task not found",
        404,
        "TASK_NOT_FOUND"
      );
    }

    return serializeTask(task);
  },

  async getByIntern(internId: string): Promise<TaskResponse[]> {
    if (!mongoose.isValidObjectId(internId)) {
      throw new TaskServiceError(
        "Invalid intern ID",
        400,
        "INVALID_INTERN_ID"
      );
    }

    const tasks = await taskRepository.findByIntern(internId);
    return tasks.map(serializeTask);
  },

  async getByInternship(internshipId: string): Promise<TaskResponse[]> {
    if (!mongoose.isValidObjectId(internshipId)) {
      throw new TaskServiceError(
        "Invalid internship ID",
        400,
        "INVALID_INTERNSHIP_ID"
      );
    }

    const tasks = await taskRepository.findByInternship(internshipId);
    return tasks.map(serializeTask);
  },

  async create(data: CreateTaskInput): Promise<TaskResponse> {
    await validateReferences(data.internshipId, data.internId);

    const task = await taskRepository.create(data);
    return serializeTask(task);
  },

  async update(
    id: string,
    data: UpdateTaskInput
  ): Promise<TaskResponse> {
    const currentTask = await taskRepository.findById(id);

    if (!currentTask) {
      throw new TaskServiceError(
        "Task not found",
        404,
        "TASK_NOT_FOUND"
      );
    }

    const internshipId = data.internshipId ?? currentTask.internshipId.toString();
    const internId = data.internId ?? currentTask.internId.toString();

    if (data.internshipId || data.internId) {
      await validateReferences(internshipId, internId);
    }

    const task = await taskRepository.update(id, data);

    if (!task) {
      throw new TaskServiceError(
        "Task not found",
        404,
        "TASK_NOT_FOUND"
      );
    }

    return serializeTask(task);
  },

  async delete(id: string): Promise<void> {
    const task = await taskRepository.delete(id);

    if (!task) {
      throw new TaskServiceError(
        "Task not found",
        404,
        "TASK_NOT_FOUND"
      );
    }
  },
};