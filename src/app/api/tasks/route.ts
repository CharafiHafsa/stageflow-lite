import { NextRequest, NextResponse } from "next/server";

import { connectDB } from "@/lib/db/mongoose";
import { handleApiError } from "@/lib/api/handle-error";

import { taskService } from "@/features/tasks/task.service";
import { createTaskSchema } from "@/features/tasks/task.schema";

export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const internId = searchParams.get("internId");
    const internshipId = searchParams.get("internshipId");

    let tasks;

    if (internId) {
      tasks = await taskService.getByIntern(internId);
    } else if (internshipId) {
      tasks = await taskService.getByInternship(internshipId);
    } else {
      tasks = await taskService.getAll();
    }

    return NextResponse.json({
      success: true,
      data: tasks,
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    let body;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "INVALID_JSON",
            message: "Invalid JSON body",
          },
        },
        { status: 400 }
      );
    }

    const validation = createTaskSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "VALIDATION_ERROR",
            message: "Invalid task information",
            details: validation.error.flatten(),
          },
        },
        { status: 400 }
      );
    }

    await connectDB();

    const task = await taskService.create(validation.data);

    return NextResponse.json(
      {
        success: true,
        data: task,
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}