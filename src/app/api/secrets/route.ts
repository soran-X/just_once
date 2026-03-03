import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/supabase";
import { v4 as uuidv4 } from "uuid";

// POST /api/secrets — create a new secret
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { content } = body;

    if (!content || typeof content !== "string" || !content.trim()) {
      return NextResponse.json({ error: "Content is required." }, { status: 400 });
    }

    const id = uuidv4();
    await db.insert(id, content.trim());

    return NextResponse.json({ id }, { status: 201 });
  } catch (err) {
    console.error("Unexpected error:", err);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}
