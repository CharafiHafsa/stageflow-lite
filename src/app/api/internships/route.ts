import { NextRequest, NextResponse } from "next/server";

import { connectDB } from "@/lib/db/mongoose";
import { handleApiError } from "@/lib/api/handle-error";

import { internshipService } from "@/features/internships/internship.service";
import { createInternshipSchema } from "@/features/internships/internship.schema";

export async function GET() {
  try {
    await connectDB();

    const internships = await internshipService.getAll();

    return NextResponse.json({
      success: true,
      data: internships,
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
        { success: false, error: { code: "INVALID_JSON", message: "Invalid JSON body" } },
        { status: 400 }
      );
    }

    const validation = createInternshipSchema.safeParse(body);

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

    const internship = await internshipService.create(validation.data);

    return NextResponse.json(
      { success: true, data: internship },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}