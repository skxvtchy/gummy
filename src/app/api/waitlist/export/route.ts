import { timingSafeEqual } from "node:crypto";
import { listWaitlist } from "@/lib/waitlist";

// Download the waitlist as CSV:
//   curl -H "Authorization: Bearer $WAITLIST_EXPORT_TOKEN" https://<domain>/api/waitlist/export -o waitlist.csv

function authorized(req: Request) {
  const token = process.env.WAITLIST_EXPORT_TOKEN;
  const header = req.headers.get("authorization") ?? "";
  if (!token || !header.startsWith("Bearer ")) return false;
  const given = Buffer.from(header.slice(7));
  const expected = Buffer.from(token);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

function csvCell(value: string) {
  // neutralize spreadsheet formulas, then quote if needed
  const v = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
}

export async function GET(req: Request) {
  if (!authorized(req)) {
    return new Response("Unauthorized", { status: 401 });
  }
  const entries = await listWaitlist();
  if (!entries) {
    return new Response("Waitlist storage is not configured", { status: 503 });
  }
  const csv = [
    "email,flavor,joined_at",
    ...entries.map((e) => [e.email, e.flavor, e.joinedAt].map(csvCell).join(",")),
  ].join("\n");
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="waitlist.csv"',
      "Cache-Control": "no-store",
    },
  });
}
