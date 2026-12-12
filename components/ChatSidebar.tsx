"use client";

import { useEffect, useState } from "react";
import { History, LogOut, Plus, Trash2 } from "lucide-react";
import { AddaLogo } from "@/components/AddaLogo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Chat } from "@/lib/aiChat";

interface ChatSidebarProps {
  chats: Chat[];
  activeId: string | null;
  open: boolean;
  panelOpen: boolean;
  onTogglePanel: () => void;
  onNew: () => void;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
  onLogout: () => void;
}

type ChatGroup = { label: string; items: Chat[] };

/** আজ / গতকাল / এর আগে ভাগ করা */
function groupChats(chats: Chat[], now: Date): ChatGroup[] {
  if (chats.length === 0) return [];

  const startOfToday = new Date(now);
  startOfToday.setHours(0, 0, 0, 0);
  const dayMs = 86_400_000;

  const groups: ChatGroup[] = [
    { label: "আজ", items: [] },
    { label: "গতকাল", items: [] },
    { label: "এর আগে", items: [] },
  ];

  const sorted = [...chats].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );

  for (const c of sorted) {
    const t = new Date(c.updatedAt).getTime();
    if (t >= startOfToday.getTime()) groups[0].items.push(c);
    else if (t >= startOfToday.getTime() - dayMs) groups[1].items.push(c);
    else groups[2].items.push(c);
  }
  return groups.filter((g) => g.items.length > 0);
}

const railBtn =
  "flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-500 dark:hover:bg-[#1e293b] dark:hover:text-slate-100";

export function ChatSidebar({
  chats,
  activeId,
  open,
  panelOpen,
  onTogglePanel,
  onNew,
  onSelect,
  onDelete,
  onClose,
  onLogout,
}: ChatSidebarProps) {
  // null = এখনো client-এ হিসাব হয়নি (build/prerender-এর সময় এটাই থাকে)
  const [groups, setGroups] = useState<ChatGroup[] | null>(null);

  useEffect(() => {
    setGroups(groupChats(chats, new Date()));
  }, [chats]);

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-30 bg-black/50 md:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex transition-transform md:static md:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* সরু আইকন পটি */}
        <div className="flex w-14 shrink-0 flex-col items-center gap-2 border-r border-slate-200 bg-white py-3 dark:border-[#1e293b] dark:bg-[#0b1222]">
          <div className="mb-2">
            <AddaLogo size={32} />
          </div>

          <button onClick={onNew} title="নতুন চ্যাট" className={railBtn}>
            <Plus className="h-5 w-5" />
          </button>

          <div className="hidden md:block">
            <button
              onClick={onTogglePanel}
              title="চ্যাটের ইতিহাস"
              className={`${railBtn} ${
                panelOpen
                  ? "bg-slate-100 text-slate-900 dark:bg-[#1e293b] dark:text-slate-100"
                  : ""
              }`}
            >
              <History className="h-5 w-5" />
            </button>
          </div>

          <div className="mt-auto flex flex-col items-center gap-2">
            <ThemeToggle />
            <button onClick={onLogout} title="লগআউট" className={railBtn}>
              <LogOut className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* চ্যাটের ইতিহাস */}
        <div
          className={`${
            panelOpen ? "flex" : "flex md:hidden"
          } w-64 shrink-0 flex-col border-r border-slate-200 bg-white dark:border-[#1e293b] dark:bg-[#0d1526]`}
        >
          <div className="px-4 pb-2 pt-4">
            <span className="text-[17px] font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              Adda <span className="font-normal text-blue-600">AI</span>
            </span>
          </div>

          <div className="mt-2 flex-1 overflow-y-auto px-2 pb-2">
            {groups === null ? null : groups.length === 0 ? (
              <p className="px-3 py-8 text-center text-xs text-slate-400 dark:text-slate-600">
                এখনো কোনো চ্যাট নেই
              </p>
            ) : (
              groups.map((g) => (
                <div key={g.label} className="mb-4">
                  <p className="px-3 pb-1.5 text-[11px] font-medium text-slate-400 dark:text-slate-500">
                    {g.label}
                  </p>
                  <ul className="space-y-0.5">
                    {g.items.map((chat) => (
                      <li key={chat.id}>
                        <div
                          role="button"
                          tabIndex={0}
                          onClick={() => onSelect(chat.id)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") onSelect(chat.id);
                          }}
                          className={`group flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm transition ${
                            chat.id === activeId
                              ? "bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300"
                              : "text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-[#1e293b]/70"
                          }`}
                        >
                          <span className="flex-1 truncate">{chat.title}</span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onDelete(chat.id);
                            }}
                            className="rounded p-1 text-slate-400 opacity-0 transition hover:text-red-500 group-hover:opacity-100"
                            aria-label="চ্যাট মুছুন"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              ))
            )}
          </div>
        </div>
      </aside>
    </>
  );
}