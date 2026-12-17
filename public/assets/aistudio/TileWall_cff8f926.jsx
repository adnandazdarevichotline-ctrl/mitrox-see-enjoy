const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useEffect, useRef, useState } from "react";
import { ImagePlus, Send, X } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Image } from "@/components/ui/image";
import { useLang } from "@/components/LanguageContext";
import { inputClass, goldBtn } from "@/lib/styles";

const NAME_KEY = "see-enjoy-name";

export default function TileWall({ room }) {
  const { t } = useLang();
  const [posts, setPosts] = useState([]);
  const [signed, setSigned] = useState({});
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [text, setText] = useState("");
  const [photo, setPhoto] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [sending, setSending] = useState(false);
  const fileRef = useRef(null);

  useEffect(() => {
    setName(localStorage.getItem(NAME_KEY) || "");
    let active = true;

    db.entities.Message.filter({ room, kind: "wall" }, { sort: "-created_date", limit: 40 })
      .then((page) => {
        if (!active) return;
        setPosts(page?.items || []);
        setLoading(false);
      })
      .catch(() => active && setLoading(false));

    const unsubscribe = db.entities.Message.subscribe((event) => {
      if (event.data?.room !== room || event.data?.kind !== "wall") return;
      setPosts((prev) => {
        if (event.type === "create") {
          if (prev.some((post) => post.id === event.data.id)) return prev;
          return [event.data, ...prev];
        }
        if (event.type === "delete") return prev.filter((post) => post.id !== event.id);
        return prev;
      });
    });

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, [room]);

  // private photos are stored as file_uri; resolve short-lived links for display
  useEffect(() => {
    const pending = [...new Set(posts.map((post) => post.photo_url).filter((uri) => uri && !(uri in signed)))];
    if (pending.length === 0) return;
    let active = true;

    Promise.all(
      pending.map(async (uri) => {
        try {
          const { signed_url } = await db.integrations.Core.CreateFileSignedUrl({ file_uri: uri, expires_in: 3600 });
          return [uri, signed_url];
        } catch {
          return [uri, null];
        }
      })
    ).then((entries) => {
      if (active) setSigned((prev) => ({ ...prev, ...Object.fromEntries(entries) }));
    });

    return () => {
      active = false;
    };
  }, [posts, signed]);

  const pickPhoto = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { file_uri } = await db.integrations.Core.UploadPrivateFile({ file });
      const { signed_url } = await db.integrations.Core.CreateFileSignedUrl({ file_uri, expires_in: 3600 });
      setPhoto({ uri: file_uri, url: signed_url });
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    const body = text.trim();
    if ((!body && !photo) || sending) return;
    const author = name.trim() || "Guest";
    localStorage.setItem(NAME_KEY, author);
    setSending(true);
    const payload = { room, author_name: author, body: body || "Photo", kind: "wall" };
    if (photo) payload.photo_url = photo.uri;
    setText("");
    setPhoto(null);
    try {
      await db.entities.Message.create(payload);
    } finally {
      setSending(false);
    }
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
              {post.photo_url && signed[post.photo_url] ? (
                <Image src={signed[post.photo_url]} alt="" className="h-52 w-full object-cover" fittingType="fill" />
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