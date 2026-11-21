import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";

import { connectDB } from "@/lib/db/mongoose";
import { handleApiError } from "@/lib/api/handle-error";

import { taskService } from "@/features/tasks/task.service";
import { updateTaskSchema } from "@/features/tasks/task.schema";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(
  _request: NextRequest,
  { params }: RouteContext
) {
  try {
    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "INVALID_ID",
            message: "Invalid task ID",
          },
        },
        { status: 400 }
      );
    }

    await connectDB();

    const task = await taskService.getById(id);

    return NextResponse.json({
      success: true,
      data: task,
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: RouteContext
) {
  try {
    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "INVALID_ID",
            message: "Invalid task ID",
          },
        },
        { status: 400 }
      );
    }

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

    const validation = updateTaskSchema.safeParse(body);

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

    const task = await taskService.update(id, validation.data);

    return NextResponse.json({
      success: true,
      data: task,
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: RouteContext
) {
  try {
    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "INVALID_ID",
            message: "Invalid task ID",
          },
        },
        { status: 400 }
      );
    }

    await connectDB();

    await taskService.delete(id);

    return NextResponse.json({
      success: true,
      message: "Task deleted successfully",
    });
  } catch (error) {
    return handleApiError(error);
  }
}