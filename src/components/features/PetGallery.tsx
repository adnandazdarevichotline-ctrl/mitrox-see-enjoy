import React, { useEffect, useState } from "react";
import { Camera, Heart, Plus } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { toast } from "sonner";

type Category = "All" | "Pets" | "Repairs" | "Trips";

interface GalleryPhoto {
  id: string;
  author: string;
  category: Exclude<Category, "All">;
  caption: string;
  url: string;
  likes: number;
  liked?: boolean;
}

const SEED_PHOTOS: GalleryPhoto[] = [
  {
    id: "ph1",
    author: "Elena M.",
    category: "Pets",
    caption: "Bobo waiting by the park bench after our morning pack walk.",
    url: "https://images.unsplash.com/photo-1587300003388-59208cc962cb?auto=format&fit=crop&w=900&q=80",
    likes: 18,
  },
  {
    id: "ph2",
    author: "Amir K.",
    category: "Repairs",
    caption: "Restored 1960s brass desk lamp with braided fabric cord.",
    url: "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=900&q=80",
    likes: 14,
  },
  {
    id: "ph3",
    author: "Selma B.",
    category: "Trips",
    caption: "Blue hour above the valley ridge on Saturday's train loop.",
    url: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=900&q=80",
    likes: 23,
  },
  {
    id: "ph4",
    author: "Lukas W.",
    category: "Pets",
    caption: "Milo supervising balcony herbs in the afternoon sun.",
    url: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=900&q=80",
    likes: 21,
  },
];

const STORAGE_KEY = "see-enjoy-photos-v1";

export default function PetGallery() {
  const { user } = useAuth();
  const [photos, setPhotos] = useState<GalleryPhoto[]>(SEED_PHOTOS);
  const [filter, setFilter] = useState<Category>("All");
  const [category, setCategory] = useState<Exclude<Category, "All">>("Pets");
  const [caption, setCaption] = useState("");
  const [url, setUrl] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) setPhotos(parsed);
      }
    } catch {
      // ignore
    }
  }, []);

  const persist = (next: GalleryPhoto[]) => {
    setPhotos(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const addPhoto = (e: React.FormEvent) => {
    e.preventDefault();
    if (!caption.trim()) return;
    const photoUrl =
      url.trim() ||
      "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=900&q=80";
    const next: GalleryPhoto[] = [
      {
        id: `${Date.now()}`,
        author: user.name,
        category,
        caption: caption.trim(),
        url: photoUrl,
        likes: 1,
        liked: true,
      },
      ...photos,
    ];
    persist(next);
    setCaption("");
    setUrl("");
    toast.success("Photo added to the wall");
  };

  const toggleLike = (id: string) => {
    persist(
      photos.map((p) => {
        if (p.id !== id) return p;
        const liked = !p.liked;
        return { ...p, liked, likes: liked ? p.likes + 1 : Math.max(0, p.likes - 1) };
      })
    );
  };

  const visible = filter === "All" ? photos : photos.filter((p) => p.category === filter);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1.5">
          {(["All", "Pets", "Repairs", "Trips"] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] transition-colors ${
                filter === cat
                  ? "gold-frame text-[#051324]"
                  : "border border-[rgba(255,209,71,0.3)] text-[#C6D5E4] hover:text-[#FFF3C4]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={addPhoto} className="space-y-2.5 rounded-xl royal-card p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#FFD147]">
            <Camera className="h-3.5 w-3.5" />
            Share a photo
          </span>
          <div className="flex gap-1">
            {(["Pets", "Repairs", "Trips"] as const).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                  category === c
                    ? "bg-[#FFD147] text-[#051324]"
                    : "border border-[rgba(255,209,71,0.25)] text-[#9FB3C8]"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          <input
            type="text"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Caption (what's in the picture?)"
            className="h-9 rounded-lg border border-[rgba(255,209,71,0.25)] bg-[#051324] px-3 text-xs text-[#FFF3C4] placeholder:text-[#7E93AB] focus:border-[#FFD147] focus:outline-none"
          />
          <div className="flex gap-2">
            <input
              type="url"
              value={url.startsWith("data:") ? "" : url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="Image URL (or pick file)"
              className="h-9 min-w-0 flex-1 rounded-lg border border-[rgba(255,209,71,0.25)] bg-[#051324] px-3 text-xs text-[#FFF3C4] placeholder:text-[#7E93AB] focus:border-[#FFD147] focus:outline-none"
            />
            <label className="inline-flex h-9 cursor-pointer items-center rounded-lg border border-[rgba(255,209,71,0.35)] px-3 text-[10px] font-bold uppercase tracking-wider text-[#F2E4BE] hover:border-[#FFD147]">
              Upload
              <input type="file" accept="image/*" onChange={handleFile} className="hidden" />
            </label>
          </div>
        </div>
        <button
          type="submit"
          className="inline-flex h-9 items-center gap-1.5 rounded-full gold-frame px-4 text-[10px] font-bold uppercase tracking-[0.16em] text-[#051324]"
        >
          <Plus className="h-3.5 w-3.5" />
          Post photo
        </button>
      </form>

      <div className="grid gap-3.5 sm:grid-cols-2">
        {visible.map((p) => (
          <figure
            key={p.id}
            className="overflow-hidden rounded-[22px] gold-frame p-[2.5px] shadow-[0_18px_40px_-24px_rgba(0,0,0,0.95)]"
          >
            <div className="overflow-hidden rounded-[19.5px] bg-[#071b2e]">
              <div className="relative aspect-[4/3] overflow-hidden">
                <img src={p.url} alt={p.caption} className="h-full w-full object-cover" />
                <span className="absolute left-3 top-3 rounded-full border border-[rgba(255,209,71,0.45)] bg-[#051324]/80 px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.2em] text-[#FFD147]">
                  {p.category}
                </span>
              </div>
              <figcaption className="p-3.5">
                <p className="text-xs leading-relaxed text-[#D7E3EF]">{p.caption}</p>
                <div className="mt-2.5 flex items-center justify-between">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#7E93AB]">
                    {p.author}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleLike(p.id)}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      p.liked
                        ? "bg-[#FFD147]/20 text-[#FFD147]"
                        : "text-[#9FB3C8] hover:text-[#FFF3C4]"
                    }`}
                  >
                    <Heart className={`h-3 w-3 ${p.liked ? "fill-[#FFD147] text-[#FFD147]" : ""}`} />
                    {p.likes}
                  </button>
                </div>
              </figcaption>
            </div>
          </figure>
        ))}
      </div>
    </div>
  );
}
