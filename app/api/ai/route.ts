import { GoogleGenAI } from "@google/genai";
import { isAllowed } from "@/lib/access";

// Vercel এ ফাংশন সর্বোচ্চ কত সেকেন্ড চলবে
export const maxDuration = 30;

const MODELS = [
  "gemini-flash-lite-latest",
  "gemini-flash-latest",
  "gemini-2.5-flash",
  "gemini-2.5-flash-lite",
];

const MAX_MESSAGES = 20;
const MAX_CHARS = 4000;
const RATE_LIMIT = 10; // প্রতি মিনিটে প্রতি আইপি
const hits = new Map<string, number[]>();

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function tooManyRequests(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > RATE_LIMIT;
}

export async function POST(req: Request) {
    if (!isAllowed(req.headers.get("x-access-code"))) {
    return Response.json({ reply: "অনুমতি নেই।" }, { status: 401 });
  }
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return Response.json(
      { reply: "সার্ভারে সমস্যা আছে, পরে চেষ্টা করুন।" },
      { status: 500 }
    );
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (tooManyRequests(ip)) {
    return Response.json(
      { reply: "অনেক দ্রুত মেসেজ পাঠাচ্ছেন। এক মিনিট অপেক্ষা করে আবার চেষ্টা করুন।" },
      { status: 429 }
    );
  }

  let messages: { role: string; content: string }[];
  try {
    const body = await req.json();
    messages = Array.isArray(body.messages) ? body.messages : [];
  } catch {
    return Response.json({ reply: "অনুরোধটি ঠিক নেই।" }, { status: 400 });
  }

  // শেষের কয়েকটা মেসেজ, প্রতিটার দৈর্ঘ্য সীমিত
  const contents = messages.slice(-MAX_MESSAGES).map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: String(m.content ?? "").slice(0, MAX_CHARS) }],
  }));

  if (contents.length === 0) {
    return Response.json({ reply: "কিছু লিখুন।" }, { status: 400 });
  }

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: { apiVersion: "v1beta" },
  });

  let lastError = "";

  for (const model of MODELS) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents,
        config: {
          systemInstruction:
            "You are Adda AI, a helpful assistant. Reply in the same language the user writes in.",
        },
      });
      return Response.json({ reply: response.text });
    } catch (error) {
      lastError = error instanceof Error ? error.message : "Unknown error";
      console.error(`❌ ${model}:`, lastError.slice(0, 150));
      if (lastError.includes("503")) await sleep(500);
    }
  }

  const busy = lastError.includes("503") || lastError.includes("429");
  return Response.json(
    {
      reply: busy
        ? "AI এখন ব্যস্ত আছে, কয়েক সেকেন্ড পর আবার চেষ্টা করুন।"
        : "দুঃখিত, কিছু একটা সমস্যা হয়েছে।",
    },
    { status: 500 }
  );
}