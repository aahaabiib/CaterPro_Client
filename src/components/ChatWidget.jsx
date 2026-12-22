"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Bot, Send, Sparkles, X } from "lucide-react";
import { api } from "@/lib/api";

const starters = [
  "Birthday party, 80 guests, budget ৳40,000",
  "How does payment work?",
  "Suggest a wedding menu for 150 guests",
];

const greeting = {
  role: "assistant",
  content: "Hi! I'm CaterPro Assistant 👋 Tell me your event type, guest count, budget and food preferences, and I'll suggest packages from our live catalogue.",
};

// turn "/packages/<id>" paths in replies into real links, and **bold** into <strong>
function renderMessage(text) {
  return text.split("\n").map((line, i) => {
    const parts = line.split(/(\/packages\/[a-f0-9]{24}|\*\*[^*]+\*\*)/g).filter(Boolean);
    return (
      <p key={i} className="min-h-[1em]">
        {parts.map((p, j) => {
          if (/^\/packages\/[a-f0-9]{24}$/.test(p)) {
            return <Link key={j} href={p} className="font-semibold text-primary underline">View package →</Link>;
          }
          if (p.startsWith("**") && p.endsWith("**")) return <strong key={j}>{p.slice(2, -2)}</strong>;
          return <span key={j}>{p}</span>;
        })}
      </p>
    );
  });
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([greeting]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottom = useRef(null);

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, loading, open]);

  const send = async (text) => {
    const content = (text ?? input).trim();
    if (!content || loading) return;
    const next = [...messages, { role: "user", content }];
    setMessages(next);
    setInput("");
    setLoading(true);
    try {
      // send only real turns (skip the local greeting) and cap history
      const history = next.filter((m) => m !== greeting).slice(-12);
      const { reply } = await api.post("/ai/chat", { messages: history }, { auth: false });
      setMessages((m) => [...m, { role: "assistant", content: reply }]);
    } catch (e) {
      setMessages((m) => [
        ...m,
        { role: "assistant", content: `Sorry, I couldn't answer that just now. ${e.message || "Please try again."}`, error: true },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.section
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.97 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-24 right-4 z-50 flex h-[min(560px,calc(100vh-8rem))] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-2xl border border-base-300 bg-base-100 shadow-2xl sm:right-6"
            aria-label="CaterPro Assistant chat"
          >
            <header className="flex items-center justify-between bg-secondary px-4 py-3 text-secondary-content">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent text-accent-content"><Bot size={20} /></span>
                <div>
                  <p className="font-semibold leading-tight">CaterPro Assistant</p>
                  <p className="text-xs text-secondary-content/70">AI · uses live package data</p>
                </div>
              </div>
              <button
  type="button"
  onClick={() => setOpen(false)}
  className="btn btn-ghost btn-sm btn-circle text-white hover:bg-white/15"
  aria-label="Close chat"
>
  <X
    size={20}
    strokeWidth={2.5}
  />
</button>
            </header>

            <div className="flex-1 space-y-3 overflow-y-auto bg-base-200 p-4">
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[85%] space-y-1 rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                      m.role === "user"
                        ? "rounded-br-sm bg-primary text-primary-content"
                        : m.error
                        ? "rounded-bl-sm border border-error/30 bg-error/10 text-base-content"
                        : "rounded-bl-sm border border-base-300 bg-base-100"
                    }`}
                  >
                    {renderMessage(m.content)}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-sm border border-base-300 bg-base-100 px-4 py-3" role="status" aria-label="Assistant is typing">
                    <span className="loading loading-dots loading-sm text-primary" />
                  </div>
                </div>
              )}
              {messages.length === 1 && !loading && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {starters.map((s) => (
                    <button key={s} onClick={() => send(s)} className="rounded-full border border-base-300 bg-base-100 px-3 py-1.5 text-left text-xs font-medium hover:border-primary hover:text-primary">
                      {s}
                    </button>
                  ))}
                </div>
              )}
              <div ref={bottom} />
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                send();
              }}
              className="flex items-center gap-2 border-t border-base-300 bg-base-100 p-3"
            >
              <label htmlFor="chat-input" className="sr-only">Message</label>
              <input
                id="chat-input"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Describe your event…"
                maxLength={500}
                className="input input-bordered h-10 flex-1"
              />
              <button className="btn btn-primary btn-square h-10 min-h-10 w-10" disabled={loading || !input.trim()} aria-label="Send">
                <Send size={17} />
              </button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      <button
        onClick={() => setOpen((v) => !v)}
        className="fixed bottom-5 right-4 z-50 flex h-14 items-center gap-2 rounded-full bg-primary px-5 font-semibold text-primary-content shadow-xl transition hover:scale-105 sm:right-6"
        aria-label={open ? "Close assistant" : "Open CaterPro Assistant"}
      >
        {open ? <X size={20} /> : <Sparkles size={20} />}
        <span className="hidden sm:inline">{open ? "Close" : "Ask AI"}</span>
      </button>
    </>
  );
}
