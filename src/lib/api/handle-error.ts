import { NextResponse } from "next/server";
import { InternServiceError } from "@/features/interns/intern.service";

export function handleApiError(error:unknown){
    if(error instanceof InternServiceError){
        return NextResponse.json(
            {
                success:false,
                error:{
                    code: error.code,
                    message:error.message,
                },
            },
            {status:error.statusCode}
        );
    }

    // MongoDn duplicate-key error

    if(
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === 11000
    ){
        return NextResponse.json(
            {
                success: false,
                error:{
                    code:"DUPLICATE_RESOURCE",
                    message:"this resource already exists",
                },
            },
            {status: 409}
        );
    }
    if (error instanceof Error && "statusCode" in error && "code" in error) {
  const serviceError = error as Error & {
    statusCode: number;
    code: string;
  };

  return NextResponse.json(
    {
      success: false,
      error: {
        code: serviceError.code,
        message: serviceError.message,
      },
    },
    { status: serviceError.statusCode }
  );
}
    console.error("API error : ", error);
    return NextResponse.json(
        {
            success:false,
            error:{
                code: "INTERNAL_SERVER_ERROR",
                message: "An unexpected error occurred",
            },
        },
        {status: 500}
    );
    
}

