import { NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function POST(request: Request) {
  try {
    const { image_base64 } = await request.json();

    if (!image_base64) {
      return NextResponse.json({ error: "No image provided" }, { status: 400 });
    }

    const apiKey = process.env.SERPAPI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "API key not configured" }, { status: 500 });
    }

    const uploadResult = await cloudinary.uploader.upload(
      `data:image/jpeg;base64,${image_base64}`,
      { folder: "google-lens" }
    );

    const params = new URLSearchParams({
      engine: "google_lens",
      url: uploadResult.secure_url,
      api_key: apiKey,
    });

    const response = await fetch(
      `https://serpapi.com/search?${params.toString()}`,
      { signal: AbortSignal.timeout(30000) }
    );

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        { error: data.error ?? "SerpAPI request failed" },
        { status: response.status }
      );
    }

    return NextResponse.json(data);
  } catch (error) {
    const message =
      error instanceof Error && error.name === "TimeoutError"
        ? "Request timed out"
        : "Failed to process request";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
