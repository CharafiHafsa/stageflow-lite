import { NextRequest, NextResponse } from "next/server";

import { connectDB } from "@/lib/db/mongoose";
import { handleApiError } from "@/lib/api/handle-error";

import { internService } from "@/features/interns/intern.service";
import { createInternSchema } from "@/features/interns/intern.schema";

export async function GET() {
  try {
    await connectDB();

    const interns = await internService.getAll();

    return NextResponse.json({
      success: true,
      data: interns,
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
            message: "Request body must contain valid JSON",
          },
        },
        { status: 400 }
      );
    }

    const validation = createInternSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "VALIDATION_ERROR",
            message: "Invalid intern information",
            details: validation.error.flatten(),
          },
        },
        { status: 400 }
      );
    }

    await connectDB();

    const intern = await internService.create(validation.data);

    return NextResponse.json(
      {
        success: true,
        data: intern,
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}