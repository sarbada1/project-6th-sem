// app/api/uploads/[...path]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { createReadStream, statSync } from "fs";
import { join } from "path";
import { Readable } from "stream";

const UPLOAD_DIR = join(process.cwd(), "uploads");

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  try {
    const resolvedParams = await params;
    const filePath = join(UPLOAD_DIR, ...resolvedParams.path);

    // Check if file exists and get stats
    const stats = statSync(filePath);

    // Create file read stream
    const stream = createReadStream(filePath);

    // Convert stream to ReadableStream for Response
    const readable = Readable.from(stream);
    const readableStream = new ReadableStream({
      start(controller) {
        readable.on("data", (chunk) => controller.enqueue(chunk));
        readable.on("end", () => controller.close());
        readable.on("error", (err) => controller.error(err));
      },
    });

    // Return streaming response
    return new NextResponse(readableStream, {
      headers: {
        "Content-Type": "application/octet-stream",
        "Content-Length": stats.size.toString(),
        "Cache-Control": "no-cache, no-store, must-revalidate",
      },
    });
  } catch (error) {
    return NextResponse.json({ error: "File not found" }, { status: 404 });
  }
}
