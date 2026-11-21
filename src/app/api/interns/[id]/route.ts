import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";

import { connectDB } from "@/lib/db/mongoose";
import { handleApiError } from "@/lib/api/handle-error";

import { internService } from "@/features/interns/intern.service";
import { updateInternSchema } from "@/features/interns/intern.schema";


interface RouteContext{
    params: Promise<{id:string}>;
}

export async function GET(
    _request:NextRequest,
    {params}: RouteContext
){
    try{
        const {id} = await params;

        if(!mongoose.isValidObjectId(id)){
            return NextResponse.json(
                {
                    success: false,
                    error:{
                        code: "INVALID_ID",
                        message:"Invalid intern ID",
                    },
                },
                {status:400}
            );
        }
        await connectDB();
        
        const intern = await internService.getById(id);
        return NextResponse.json({
            success:true,
            data:intern,
        });
    }catch(error){
        return handleApiError(error);
    }
}

export async function PATCH(
    request: NextRequest,
    {params}: RouteContext
){
    try{
        const {id} = await params;

        if(!mongoose.isValidObjectId(id)){
            return NextResponse.json(
                {
                    success:false,
                    error:{
                        code:"INVALID_ID",
                        message:"Invalid intern ID",
                    },
                },
                {status:400}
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
            message: "Request body must contain valid JSON",
          },
        },
        { status: 400 }
      );
    }

    const validation = updateInternSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "VALIDATION_ERROR",
            message: "Invalid update information",
            details: validation.error.flatten(),
          },
        },
        { status: 400 }
      );
    }

    await connectDB();

    const intern = await internService.update(
      id,
      validation.data
    );

    return NextResponse.json({
      success: true,
      data: intern,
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
            message: "Invalid intern ID",
          },
        },
        { status: 400 }
      );
    }

    await connectDB();

    const intern = await internService.deactivate(id);

    return NextResponse.json({
      success: true,
      data: intern,
      message: "Intern deactivated successfully",
    });
  } catch (error) {
    return handleApiError(error);
  }
}