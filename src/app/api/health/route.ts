import {NextResponse} from "next/server";
import {connectDB} from "@/lib/db/mongoose";


export async function GET() {
    try {
        await connectDB();
        return NextResponse.json({ 
            success: true,
            application: "Stageflow Lite",
            database: "connected",
            status:"healthy"
        });
    } catch  {
        return NextResponse.json({
            success: false,
            application: "Stageflow Lite",
            database:"disconnected",
            status: "unhealthy" }, { status: 503 });
    }
}