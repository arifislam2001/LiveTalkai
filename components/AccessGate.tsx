"use client";

import { ReactNode, useEffect, useState } from "react";
import { ArrowRight, Lock } from "lucide-react";
import { AddaLogo } from "@/components/AddaLogo";

const KEY = "adda-access-code";

export function getAccessCode(): string {
  try {
    return localStorage.getItem(KEY) ?? "";
  } catch {
    return "";
  }
}

export function clearAccessCode() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // এড়িয়ে যাও
  }
}

async function verify(code: string): Promise<boolean> {
  const res = await fetch("/api/access", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ code }),
  });
  if (res.status === 429) throw new Error("rate");
  const data = await res.json();
  return res.ok && data.ok === true;
}

export function AccessGate({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<"checking" | "locked" | "open">(
    "checking"
  );
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // পেজ খুললে সেভ করা কোড দিয়ে চেষ্টা (কোড না থাকলেও একবার জিজ্ঞেস করা হয়,
  // কারণ ডেভেলপমেন্টে ACCESS_CODE ছাড়াও খোলা থাকে)
  useEffect(() => {
    let alive = true;
    verify(getAccessCode())
      .then((ok) => alive && setStatus(ok ? "open" : "locked"))
      .catch(() => alive && setStatus("locked"));
    return () => {
      alive = false;
    };
  }, []);

  async function submit() {
    const value = code.trim();
    if (!value || busy) return;
    setBusy(true);
    setError("");
    try {
      const ok = await verify(value);
      if (ok) {
        try {
          localStorage.setItem(KEY, value);
        } catch {
          // স্টোরেজ বন্ধ থাকলেও এই সেশনে চলবে
        }
        setStatus("open");
      } else {
        setError("কোড ঠিক নয়।");
      }
    } catch {
      setError("অনেকবার চেষ্টা হয়েছে, এক মিনিট পর আবার দিন।");
    }
    setBusy(false);
  }

  if (status === "open") return <>{children}</>;

  if (status === "checking") {
    return <div className="h-dvh w-full bg-white dark:bg-[#0f172a]" />;
  }

  return (
    <div className="flex h-dvh w-full items-center justify-center bg-white px-4 dark:bg-[#0f172a]">
      <div className="w-full max-w-sm text-center">
        <div className="mb-5 flex justify-center">
          <AddaLogo size={48} />
        </div>
        <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-50">
          Adda AI
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          ঢুকতে গোপন কোড দিন
        </p>

        <div className="mt-6 flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-2 pl-3 shadow-sm focus-within:border-blue-500 dark:border-[#2b3a52] dark:bg-[#1e293b] dark:shadow-none">
          <Lock className="h-4 w-4 shrink-0 text-slate-400" />
          <input
            type="password"
            value={code}
            onChange={(e) => {
              setCode(e.target.value);
              setError("");
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") submit();
            }}
            placeholder="কোড"
            autoFocus
            className="min-w-0 flex-1 bg-transparent py-1.5 text-[15px] text-slate-900 outline-none placeholder:text-slate-400 dark:text-slate-100"
          />
          <button
            onClick={submit}
            disabled={!code.trim() || busy}
            aria-label="ঢুকুন"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-30"
          >
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {error && (
          <p className="mt-3 text-sm text-red-500" role="alert">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}