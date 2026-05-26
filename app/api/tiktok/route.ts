import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const username = searchParams.get("username");

  if (!username) {
    return NextResponse.json({ error: "No username provided" }, { status: 400 });
  }

  const apiKey = process.env.SEARCHAPI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "API key not configured" }, { status: 500 });
  }

  const params = new URLSearchParams({
    engine: "tiktok_profile",
    username,
    api_key: apiKey,
  });

  const response = await fetch(
    `https://www.searchapi.io/api/v1/search?${params.toString()}`,
    { signal: AbortSignal.timeout(15000) }
  );

  const data = await response.json();

  if (!response.ok) {
    return NextResponse.json(
      { error: data.error ?? "SearchAPI request failed" },
      { status: response.status }
    );
  }

  return NextResponse.json(data);
}
