"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Code, Languages, Menu, PenLine, Utensils } from "lucide-react";
import {
  AccessGate,
  clearAccessCode,
  getAccessCode,
} from "@/components/AccessGate";
import { AddaLogo } from "@/components/AddaLogo";
import { ChatInput } from "@/components/ChatInput";
import { ChatMessages } from "@/components/ChatMessages";
import { ChatSidebar } from "@/components/ChatSidebar";
import {
  Chat,
  ChatMessage,
  loadChats,
  newId,
  saveChats,
  titleFrom,
} from "@/lib/aiChat";
import { banglaFont, bodyFont } from "@/lib/fonts";

const SUGGESTIONS = [
  { icon: Utensils, text: "আমাকে একটা সহজ রান্নার রেসিপি বলো" },
  { icon: Code, text: "JavaScript এ async/await বুঝিয়ে দাও" },
  { icon: PenLine, text: "একটা ছোট গল্প লিখে দাও" },
  { icon: Languages, text: "ইংরেজি স্পোকেন শেখার টিপস দাও" },
];

function greetingFor(hour: number): string {
  if (hour >= 5 && hour < 12) return "শুভ সকাল";
  if (hour >= 12 && hour < 16) return "শুভ দুপুর";
  if (hour >= 16 && hour < 19) return "শুভ বিকেল";
  if (hour >= 19 && hour < 22) return "শুভ সন্ধ্যা";
  return "শুভ রাত্রি";
}

export default function ChatPage() {
  const router = useRouter();
  const [chats, setChats] = useState<Chat[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [panelOpen, setPanelOpen] = useState(true);
  const [hydrated, setHydrated] = useState(false);
  const [greeting, setGreeting] = useState("স্বাগতম");

  useEffect(() => {
    setChats(loadChats());
    setGreeting(greetingFor(new Date().getHours()));
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) saveChats(chats);
  }, [chats, hydrated]);

  const activeChat = chats.find((c) => c.id === activeId) ?? null;
  const messages = activeChat?.messages ?? [];

  function updateChat(id: string, fn: (c: Chat) => Chat) {
    setChats((prev) => prev.map((c) => (c.id === id ? fn(c) : c)));
  }

  function handleNewChat() {
    setActiveId(null);
    setSidebarOpen(false);
  }

  function handleSelect(id: string) {
    setActiveId(id);
    setSidebarOpen(false);
  }

  function handleDelete(id: string) {
    setChats((prev) => prev.filter((c) => c.id !== id));
    if (activeId === id) setActiveId(null);
  }

  async function handleSend(text: string) {
    if (isLoading) return;

    const now = new Date().toISOString();
    const userMsg: ChatMessage = {
      id: newId(),
      role: "user",
      content: text,
      createdAt: now,
    };

    let targetId = activeId;
    let history: ChatMessage[];

    if (!targetId) {
      targetId = newId();
      history = [userMsg];
      const chat: Chat = {
        id: targetId,
        title: titleFrom(text),
        messages: history,
        updatedAt: now,
      };
      setChats((prev) => [chat, ...prev]);
      setActiveId(targetId);
    } else {
      history = [...(activeChat?.messages ?? []), userMsg];
      updateChat(targetId, (c) => ({
        ...c,
        messages: history,
        updatedAt: now,
        title: c.messages.length === 0 ? titleFrom(text) : c.title,
      }));
    }

    const chatId = targetId;
    setIsLoading(true);

    let replyText = "দুঃখিত, কিছু একটা সমস্যা হয়েছে।";
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-access-code": getAccessCode(),
        },
        body: JSON.stringify({
          messages: history
            .slice(-20)
            .map((m) => ({ role: m.role, content: m.content })),
        }),
      });

      // কোড ভুল বা মেয়াদ শেষ হলে আবার কোডের পর্দা দেখাও
      if (res.status === 401) {
        clearAccessCode();
        window.location.reload();
        return;
      }

      const data = await res.json();
      if (data.reply) replyText = data.reply;
    } catch (err) {
      console.error(err);
    }

    const aiMsg: ChatMessage = {
      id: newId(),
      role: "assistant",
      content: replyText,
      createdAt: new Date().toISOString(),
    };
    updateChat(chatId, (c) => ({
      ...c,
      messages: [...c.messages, aiMsg],
      updatedAt: aiMsg.createdAt,
    }));
    setIsLoading(false);
  }

  return (
    <AccessGate>
      <div
        className={`${bodyFont.variable} ${banglaFont.variable} flex h-dvh w-full overflow-hidden bg-white dark:bg-[#0f172a]`}
        style={{
          fontFamily:
            "var(--font-body), var(--font-bangla), system-ui, sans-serif",
        }}
      >
        <ChatSidebar
          chats={chats}
          activeId={activeId}
          open={sidebarOpen}
          panelOpen={panelOpen}
          onTogglePanel={() => setPanelOpen((v) => !v)}
          onNew={handleNewChat}
          onSelect={handleSelect}
          onDelete={handleDelete}
          onClose={() => setSidebarOpen(false)}
          onLogout={() => router.push("/login")}
        />

        <main className="flex h-full min-w-0 flex-1 flex-col bg-white dark:bg-[#0f172a]">
          <header className="flex h-14 shrink-0 items-center gap-3 border-b border-slate-200 px-4 dark:border-[#1e293b]">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-[#1e293b] md:hidden"
              aria-label="মেনু"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="truncate text-sm font-medium text-slate-600 dark:text-slate-400">
              {activeChat?.title ?? "নতুন চ্যাট"}
            </h1>
          </header>

          {messages.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center overflow-y-auto px-4">
              <AddaLogo size={52} />
              <p className="mt-6 text-sm text-slate-500 dark:text-slate-500">
                {greeting}
              </p>
              <h2 className="mt-1 text-center text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
                আজ কী নিয়ে কাজ করবেন?
              </h2>

              <div className="mt-9 grid w-full max-w-2xl grid-cols-1 gap-3 sm:grid-cols-2">
                {SUGGESTIONS.map(({ icon: Icon, text }) => (
                  <button
                    key={text}
                    onClick={() => handleSend(text)}
                    className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-left text-sm text-slate-700 shadow-sm transition hover:border-blue-400 dark:border-[#2b3a52] dark:bg-[#1e293b] dark:text-slate-300 dark:shadow-none dark:hover:border-blue-500/70"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
                      <Icon className="h-4 w-4" />
                    </span>
                    <span>{text}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <ChatMessages messages={messages} isLoading={isLoading} />
          )}

          <ChatInput onSend={handleSend} disabled={isLoading} />
        </main>
      </div>
    </AccessGate>
  );
}