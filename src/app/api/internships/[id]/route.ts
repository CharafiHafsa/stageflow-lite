import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";

import { connectDB } from "@/lib/db/mongoose";
import { handleApiError } from "@/lib/api/handle-error";

import { internshipService } from "@/features/internships/internship.service";
import { updateInternshipSchema } from "@/features/internships/internship.schema";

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
        { success: false, error: { code: "INVALID_ID", message: "Invalid internship ID" } },
        { status: 400 }
      );
    }

    await connectDB();

    const internship = await internshipService.getById(id);

    return NextResponse.json({ success: true, data: internship });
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
        { success: false, error: { code: "INVALID_ID", message: "Invalid internship ID" } },
        { status: 400 }
      );
    }

    let body;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, error: { code: "INVALID_JSON", message: "Invalid JSON body" } },
        { status: 400 }
      );
    }

    const validation = updateInternshipSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "VALIDATION_ERROR",
            message: "Invalid internship information",
            details: validation.error.flatten(),
          },
        },
        { status: 400 }
      );
    }

    await connectDB();

    const internship = await internshipService.update(id, validation.data);

    return NextResponse.json({ success: true, data: internship });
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
        { success: false, error: { code: "INVALID_ID", message: "Invalid internship ID" } },
        { status: 400 }
      );
    }

    await connectDB();
    await internshipService.delete(id);

    return NextResponse.json({
      success: true,
      message: "Internship deleted successfully",
    });
  } catch (error) {
    return handleApiError(error);
  }
}