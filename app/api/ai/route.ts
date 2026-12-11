import { GoogleGenAI } from "@google/genai";

// আগে প্রথমটা চেষ্টা হবে, না হলে পরেরগুলো
const MODELS = [
  "gemini-flash-lite-latest",
  "gemini-flash-latest",
  "gemini-2.5-flash",
  "gemini-2.5-flash-lite",
];

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function getClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({ apiKey, httpOptions: { apiVersion: "v1beta" } });
}

// ব্রাউজারে localhost:3000/api/ai খুললে চালু মডেলের তালিকা দেখাবে
export async function GET() {
  const ai = getClient();
  if (!ai) return Response.json({ error: "GEMINI_API_KEY পাওয়া যায়নি" });

  const names: string[] = [];
  const pager = await ai.models.list();
  for await (const m of pager) {
    if (m.supportedActions?.includes("generateContent") && m.name) {
      names.push(m.name.replace("models/", ""));
    }
  }
  return Response.json({ models: names });
}

export async function POST(req: Request) {
  const ai = getClient();
  if (!ai) {
    return Response.json(
      { reply: "সার্ভার key পাচ্ছে না। সার্ভার রিস্টার্ট দিয়েছেন?" },
      { status: 500 }
    );
  }

  const { messages } = await req.json();

  const contents = messages.map((m: { role: string; content: string }) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }],
  }));

  let lastError = "";

  for (const model of MODELS) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents,
          config: {
            systemInstruction:
              "You are Adda AI, a helpful assistant. Reply in the same language the user writes in.",
          },
        });
        console.log(`✅ উত্তর এসেছে মডেল: ${model}`);
        return Response.json({ reply: response.text });
      } catch (error) {
        lastError = error instanceof Error ? error.message : "Unknown error";
        console.error(`❌ ${model} (চেষ্টা ${attempt}):`, lastError.slice(0, 150));

        // শুধু 503 হলে একই মডেলে আবার চেষ্টা, নইলে পরের মডেলে যাও
        if (!lastError.includes("503")) break;
        await sleep(1000);
      }
    }
  }

  const busy = lastError.includes("503") || lastError.includes("429");
  return Response.json(
    {
      reply: busy
        ? "AI এখন ব্যস্ত আছে, কয়েক সেকেন্ড পর আবার চেষ্টা করুন।"
        : `AI error: ${lastError.slice(0, 200)}`,
    },
    { status: 500 }
  );
}