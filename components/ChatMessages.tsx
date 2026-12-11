"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { AddaLogo } from "@/components/AddaLogo";
import { ChatMessage } from "@/lib/aiChat";

interface ChatMessagesProps {
  messages: ChatMessage[];
  isLoading: boolean;
}

function timeOf(iso: string) {
  return new Date(iso).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function ChatMessages({ messages, isLoading }: ChatMessagesProps) {
  const bottomRef = useRef<HTMLDivElement>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  async function copy(id: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((c) => (c === id ? null : c)), 1500);
    } catch {
      // ক্লিপবোর্ড বন্ধ থাকলে চুপচাপ এড়িয়ে যাও
    }
  }

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="mx-auto w-full max-w-3xl space-y-6 px-4 py-8">
        {messages.map((m) =>
          m.role === "user" ? (
            <div key={m.id} className="flex flex-col items-end gap-1">
              <div className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-sm bg-blue-600 px-4 py-2.5 text-[15px] leading-relaxed text-white">
                {m.content}
              </div>
              <span className="px-1 text-[11px] text-slate-400 dark:text-slate-600">
                {timeOf(m.createdAt)}
              </span>
            </div>
          ) : (
            <div key={m.id} className="group flex flex-col items-start gap-1">
              <div className="max-w-[92%] rounded-2xl rounded-bl-sm border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-[#2b3a52] dark:bg-[#1e293b] dark:shadow-none">
                <div className="mb-1.5 flex items-center gap-2">
                  <AddaLogo size={18} />
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Adda AI
                  </span>
                </div>
                <div className="whitespace-pre-wrap text-[15px] leading-7 text-slate-800 dark:text-slate-200">
                  {m.content}
                </div>
              </div>
              <div className="flex items-center gap-2 px-1">
                <span className="text-[11px] text-slate-400 dark:text-slate-600">
                  {timeOf(m.createdAt)}
                </span>
                <button
                  onClick={() => copy(m.id, m.content)}
                  className="flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] text-slate-400 opacity-0 transition hover:bg-slate-100 hover:text-slate-700 group-hover:opacity-100 dark:hover:bg-[#1e293b] dark:hover:text-slate-200"
                >
                  {copiedId === m.id ? (
                    <>
                      <Check className="h-3 w-3 text-emerald-500" />
                      কপি হয়েছে
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      কপি
                    </>
                  )}
                </button>
              </div>
            </div>
          )
        )}

        {isLoading && (
          <div className="max-w-[92%] rounded-2xl rounded-bl-sm border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-[#2b3a52] dark:bg-[#1e293b] dark:shadow-none">
            <div className="mb-2 flex items-center gap-2">
              <AddaLogo size={18} />
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Adda AI
              </span>
            </div>
            <div className="w-72 max-w-full space-y-2.5">
              <div className="h-3 w-[90%] animate-pulse rounded-full bg-slate-200 dark:bg-[#2b3a52]" />
              <div className="h-3 w-[70%] animate-pulse rounded-full bg-slate-200 dark:bg-[#2b3a52]" />
              <div className="h-3 w-[45%] animate-pulse rounded-full bg-slate-200 dark:bg-[#2b3a52]" />
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>
    </div>
  );
}