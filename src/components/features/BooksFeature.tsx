import React, { useEffect, useState } from "react";
import { BookOpen, Plus } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { toast } from "sonner";

interface BookExcerpt {
  id: string;
  title: string;
  author: string;
  excerpt: string;
}

const SEED_BOOKS: BookExcerpt[] = [
  {
    id: "b1",
    title: "The Copper Kettle on Elm Street",
    author: "Nadia V.",
    excerpt:
      "Chapter 1 — Nobody knew who left the brass key inside the mailbox, only that it fit the greenhouse gate nobody had opened since 1998...",
  },
  {
    id: "b2",
    title: "Notes from the 06:15 Train",
    author: "Milan D.",
    excerpt:
      "Chapter 1 — Every Tuesday morning the same grey terrier sat on seat 14B, watching the river bridges slide past like pages...",
  },
];

export default function BooksFeature({ room }: { room: string }) {
  const { user } = useAuth();
  const storageKey = `see-enjoy-books-${room}`;
  const [books, setBooks] = useState<BookExcerpt[]>(SEED_BOOKS);
  const [title, setTitle] = useState("");
  const [excerpt, setExcerpt] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) setBooks(parsed);
      }
    } catch {
      // ignore
    }
  }, [storageKey]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !excerpt.trim()) return;
    const next = [
      { id: `${Date.now()}`, title: title.trim(), author: user.name, excerpt: excerpt.trim() },
      ...books,
    ];
    setBooks(next);
    setTitle("");
    setExcerpt("");
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // ignore
    }
    toast.success("First chapter added");
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2.5">
        {books.map((b) => (
          <article key={b.id} className="rounded-xl royal-card p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-[#FFD147]" />
                <h3 className="font-display text-sm font-bold text-[#FFF3C4]">{b.title}</h3>
              </div>
              <span className="text-[10px] font-semibold text-[#7E93AB]">by {b.author}</span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#D7E3EF]">{b.excerpt}</p>
          </article>
        ))}
      </div>

      <form onSubmit={submit} className="flex flex-col gap-2 rounded-xl royal-card p-3.5 sm:flex-row">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Book title"
          className="h-9 rounded-lg border border-[rgba(255,209,71,0.25)] bg-[#051324] px-3 text-xs text-[#FFF3C4] placeholder:text-[#7E93AB] focus:border-[#FFD147] focus:outline-none sm:w-44"
        />
        <input
          type="text"
          value={excerpt}
          onChange={(e) => setExcerpt(e.target.value)}
          placeholder="Opening lines of chapter one..."
          className="h-9 flex-1 rounded-lg border border-[rgba(255,209,71,0.25)] bg-[#051324] px-3 text-xs text-[#FFF3C4] placeholder:text-[#7E93AB] focus:border-[#FFD147] focus:outline-none"
        />
        <button
          type="submit"
          className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-full gold-frame px-4 text-[10px] font-bold uppercase tracking-[0.16em] text-[#051324]"
        >
          <Plus className="h-3.5 w-3.5" />
          Add
        </button>
      </form>
    </div>
  );
}
