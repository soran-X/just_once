import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/supabase";

type Params = { id: string };

// GET /api/secrets/[id]
// - ?peek=1  → only check existence (no delete, no content returned)
// - (none)   → fetch content then immediately delete (burn on read)
export async function GET(
  request: NextRequest,
  { params }: { params: Params }
) {
  const { id } = params;
  const peek = request.nextUrl.searchParams.get("peek");

  // Validate UUID format
  const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  if (!uuidRegex.test(id)) {
    return NextResponse.json({ error: "Invalid secret ID." }, { status: 400 });
  }

  // Peek mode — just confirm the entry exists
  if (peek === "1") {
    if (!(await db.exists(id))) {
      return NextResponse.json({ error: "Secret not found." }, { status: 404 });
    }
    return NextResponse.json({ exists: true });
  }

  // Full read — get then immediately delete (burn on read)
  const content = await db.get(id);
  if (content === undefined) {
    return NextResponse.json({ error: "Secret not found." }, { status: 404 });
  }

  await db.delete(id);

  return NextResponse.json({ content });
}
