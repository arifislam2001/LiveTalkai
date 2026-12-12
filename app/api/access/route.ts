import { isAllowed } from "@/lib/access";

const hits = new Map<string, number[]>();

function tooMany(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 10; // প্রতি মিনিটে ১০ বার চেষ্টা
}

export async function POST(req: Request) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";

  if (tooMany(ip)) {
    return Response.json(
      { ok: false, error: "অনেকবার চেষ্টা হয়েছে, এক মিনিট পর আবার দিন।" },
      { status: 429 }
    );
  }

  let code = "";
  try {
    const body = await req.json();
    code = typeof body.code === "string" ? body.code : "";
  } catch {
    return Response.json({ ok: false }, { status: 400 });
  }

  return isAllowed(code)
    ? Response.json({ ok: true })
    : Response.json({ ok: false }, { status: 401 });
}