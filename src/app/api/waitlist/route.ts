import { NextResponse } from "next/server";
import { isFlavorOption } from "@/lib/catalog";
import { joinWaitlist, normalizeEmail } from "@/lib/waitlist";

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  // Honeypot: real people never fill in the hidden "company" field.
  if (typeof body.company === "string" && body.company.trim() !== "") {
    return NextResponse.json({ position: 0, alreadyJoined: false });
  }

  const email = normalizeEmail(body.email);
  if (!email) {
    return NextResponse.json({ error: "That email doesn't look right. Mind checking it?" }, { status: 400 });
  }
  const flavor = isFlavorOption(body.flavor) ? body.flavor : "variety";
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip");

  try {
    const result = await joinWaitlist(email, flavor, ip);
    if (!result.ok) {
      return result.reason === "rate_limited"
        ? NextResponse.json({ error: "Whoa, easy there! Try again in a bit." }, { status: 429 })
        : NextResponse.json(
            { error: "The waitlist isn't connected yet. Add Upstash Redis to this project to collect signups." },
            { status: 503 },
          );
    }
    return NextResponse.json({ position: result.position, alreadyJoined: result.alreadyJoined });
  } catch (err) {
    console.error("[waitlist] failed to save signup", err);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
