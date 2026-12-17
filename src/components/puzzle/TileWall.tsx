import React, { useEffect, useRef, useState } from "react";
import { ImagePlus, Send, X } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Image } from "@/components/ui/image";
import { useLang } from "@/components/LanguageContext";
import { inputClass, goldBtn } from "@/lib/styles";

const NAME_KEY = "see-enjoy-name";

interface WallMessage {
  id: string;
  room: string;
  author_name: string;
  body: string;
  kind: "wall";
  photo_url?: string;
}

const DEFAULT_POSTS = (room: string): WallMessage[] => [
  {
    id: `${room}-seed-1`,
    room,
    author_name: "Jasmina H.",
    body: "Tried step 2 from the short guide yesterday — saved me an entire afternoon! Happy to lend a hand if someone nearby wants company.",
    kind: "wall",
  },
  {
    id: `${room}-seed-2`,
    room,
    author_name: "Thomas R.",
    body: "I have spare supplies and extra time on Saturday morning. Drop a reply here or jump into the room chat.",
    kind: "wall",
  },
];

export default function TileWall({ room }: { room: string }) {
  const { t } = useLang();
  const [posts, setPosts] = useState<WallMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [text, setText] = useState("");
  const [photo, setPhoto] = useState<{ url: string } | null>(null);
  const [uploading, setUploading] = useState(false);
  const [sending, setSending] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const storageKey = `see-enjoy-wall-v2-${room}`;

  useEffect(() => {
    setName(localStorage.getItem(NAME_KEY) || "");
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setPosts(parsed);
          setLoading(false);
          return;
        }
      }
    } catch {
      // ignore
    }
    setPosts(DEFAULT_POSTS(room));
    setLoading(false);
  }, [room, storageKey]);

  const pickPhoto = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setPhoto({ url: reader.result });
      }
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    };
    reader.onerror = () => {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    };
    reader.readAsDataURL(file);
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const body = text.trim();
    if ((!body && !photo) || sending) return;
    const author = name.trim() || "Guest";
    localStorage.setItem(NAME_KEY, author);
    setSending(true);
    const newPost: WallMessage = {
      id: `${Date.now()}`,
      room,
      author_name: author,
      body: body || "Photo",
      kind: "wall",
      ...(photo ? { photo_url: photo.url } : {}),
    };
    const next = [newPost, ...posts];
    setPosts(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // ignore
    }
    setText("");
    setPhoto(null);
    setSending(false);
  };

  return (
    <div className="space-y-4">
      <form onSubmit={submit} className="space-y-2 rounded-2xl royal-card p-3">
        <div className="flex gap-2">
          <Input
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder={t("ui.name")}
            maxLength={40}
            className={`${inputClass} h-10 w-28 shrink-0`}
          />
          <Input
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="Ask a question or share what worked…"
            maxLength={400}
            className={`${inputClass} h-10 flex-1`}
          />
        </div>

        {photo ? (
          <div className="relative w-24">
            <Image src={photo.url} alt="Attached photo" className="h-24 w-24 rounded-xl object-cover" fittingType="fill" />
            <button
              type="button"
              onClick={() => setPhoto(null)}
              aria-label="Remove photo"
              className="absolute -right-1.5 -top-1.5 flex h-6 w-6 items-center justify-center rounded-full border border-[rgba(255,209,71,0.4)] bg-[#051324] text-[#FFD147]"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        ) : null}

        <div className="flex items-center justify-between gap-2">
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[rgba(255,209,71,0.3)] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#F2E4BE] hover:border-[#FFD147]">
            <ImagePlus className="h-3.5 w-3.5 text-[#FFD147]" />
            {uploading ? t("ui.uploading") : "Add a photo"}
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={pickPhoto}
              className="sr-only"
              disabled={uploading}
            />
          </label>

          <button
            type="submit"
            disabled={sending || uploading || (!text.trim() && !photo)}
            className={`${goldBtn} inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-[10px] uppercase tracking-[0.16em] disabled:opacity-50`}
          >
            <Send className="h-3.5 w-3.5" />
            {t("ui.post")}
          </button>
        </div>
      </form>

      {loading ? (
        <p className="py-6 text-center text-sm text-[#7E93AB]">{t("ui.loading")}</p>
      ) : posts.length === 0 ? (
        <p className="py-6 text-center text-sm text-[#7E93AB]">{t("ui.empty")}</p>
      ) : (
        <div className="space-y-2.5">
          {posts.map((post) => (
            <article key={post.id} className="overflow-hidden rounded-2xl royal-card">
              {post.photo_url ? (
                <Image src={post.photo_url} alt="" className="h-52 w-full object-cover" fittingType="fill" />
              ) : null}
              <div className="p-3">
                <p className="whitespace-pre-wrap break-words text-[13px] leading-relaxed text-[#E4EDF6]">{post.body}</p>
                <p className="mt-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#7E93AB]">
                  {post.author_name || "Guest"}
                </p>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
