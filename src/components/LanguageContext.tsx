import React, { createContext, useContext, useEffect, useState } from "react";

export type AppLanguage = "DE" | "BHS" | "TR" | "EN" | "ES" | "AR" | "PL" | "RU";

export const LANGUAGE_OPTIONS: Array<{ code: AppLanguage; label: string; native: string }> = [
  { code: "DE", label: "DE", native: "Deutsch" },
  { code: "BHS", label: "BHS", native: "Bos / Hrv / Srp" },
  { code: "TR", label: "TR", native: "Türkçe" },
  { code: "EN", label: "EN", native: "English" },
  { code: "ES", label: "ES", native: "Español" },
  { code: "AR", label: "AR", native: "العربية" },
  { code: "PL", label: "PL", native: "Polski" },
  { code: "RU", label: "RU", native: "Русский" },
];

const VALID_CODES = new Set<string>(LANGUAGE_OPTIONS.map((l) => l.code));

const BASE_EN: Record<string, string> = {
  "ui.name": "Name",
  "ui.uploading": "Uploading…",
  "ui.post": "Post",
  "ui.loading": "Loading…",
  "ui.empty": "No posts yet. Be the first neighbour to share!",
  "ui.save": "Save",
  "ui.close": "Close",
  "nav.worlds": "Worlds",
  "nav.gaming": "VIP Gaming",
  "nav.chat": "Chat",
  "nav.photos": "Photos",
  "nav.hangouts": "Hangouts",
  "nav.video": "Video",
  "nav.fun": "Fun",
  "nav.community": "Community",
  "drawer.title": "SEITENPANEL",
  "drawer.featured": "Featured Portal",
  "drawer.omnariumDesc": "Explore the MITROX Omnarium ecosystem, creative tools & curated universe.",
  "drawer.omnariumCta": "Open Omnarium",
  "drawer.sections": "See & Enjoy Sections",
  "drawer.vipGames": "8 VIP Games",
  "drawer.profile": "Neighbour Badge",
  "home.kicker": "MITROX · Community Studio",
  "home.title": "Four worlds. One glowing community.",
  "home.subtitle": "Every golden piece is a door. Choose one, meet your neighbours, and share what you know.",
  "home.arcadeKicker": "Permanent Lounge · Free Virtual Chips",
  "home.arcadeTitle": "MITROX VIP Gaming & Arcade",
  "home.arcadeDesc": "Play classic 3D Turkish Okey, Vita Mahjong, Royal Jewels, UNO, Empire Board, Dots & Boxes, Chess, Backgammon, Dominoes, Remi, Jamb & Royal 777 Slots.",
  "home.arcadeCta": "Enter VIP Arcade",
  "hub.eyebrow": "MITROX · Permanent Lounge",
  "hub.title": "MITROX VIP Gaming & Arcade",
  "hub.subtitle": "Eight playable classics sharing one free virtual VIP chip wallet. Strictly for fun — no real-money gambling.",
  "hub.vipChips": "VIP Chips",
  "hub.virtualNote": "Free virtual chips only · No real-money gambling",
  "hub.refill": "Refill +2,500",
  "hub.playNow": "Play Now",
  "hub.backToHub": "All 8 VIP Games",
  "hub.allGames": "All VIP Games",
  "hub.bonusTitle": "More Royal Salon Tables",
  "hub.communityCorner": "Community Fun Corner",
  "fun.eyebrow": "FUN · MITROX STUDIO",
  "fun.title": "Play a little every day",
  "fun.subtitle": "Open the full MITROX VIP Gaming & Arcade or enjoy daily surprises, community quiz, poems, first chapters and monthly challenges.",
  "okey.title": "Turkish Okey VIP",
  "okey.gosterge": "Indicator (Gösterge)",
  "okey.okeyWild": "Wild Okey",
  "okey.yourTurnDraw": "Your turn — draw from the center stack or left discard.",
  "okey.yourTurnDiscard": "Your turn — drag 1 tile to your discard corner, or onto center stack to finish.",
  "okey.newRound": "New Round",
  "okey.sortRuns": "Sort 1-2-3",
  "okey.sortSets": "Sort 7-7-7",
  "okey.sortPairs": "Pairs",
  "okey.finishHint": "Drop 15th tile to Finish",
  "okey.discardHint": "Discard Here",
  "okey.drawHint": "Draw",
  "okey.tip": "Drag tiles smoothly across both tiers · Double-tap a tile to flip it upside-down",
};

const DICT: Record<AppLanguage, Partial<Record<string, string>>> = {
  EN: BASE_EN,
  DE: {
    "ui.name": "Name",
    "ui.uploading": "Lädt…",
    "ui.post": "Posten",
    "ui.loading": "Lädt…",
    "ui.empty": "Noch keine Beiträge. Schreib als Erste/r!",
    "ui.save": "Speichern",
    "ui.close": "Schließen",
    "nav.worlds": "Welten",
    "nav.gaming": "VIP Gaming",
    "nav.chat": "Chat",
    "nav.photos": "Fotos",
    "nav.hangouts": "Treffen",
    "nav.video": "Video",
    "nav.fun": "Fun",
    "nav.community": "Community",
    "drawer.title": "SEITENPANEL",
    "drawer.featured": "Empfohlenes Portal",
    "drawer.omnariumDesc": "Entdecke das MITROX Omnarium Ökosystem, kreative Tools & kuratierte Welten.",
    "drawer.omnariumCta": "Omnarium öffnen",
    "drawer.sections": "See & Enjoy Bereiche",
    "drawer.vipGames": "8 VIP-Spiele",
    "drawer.profile": "Nachbar-Name",
    "home.kicker": "MITROX · Community Studio",
    "home.title": "Four worlds. One glowing community.",
    "home.subtitle": "Jedes goldene Puzzleteil ist eine Tür. Wähle eines, triff Nachbarn und teile dein Wissen.",
    "home.arcadeKicker": "Dauerhafte Lounge · Gratis VIP-Chips",
    "home.arcadeTitle": "MITROX VIP Gaming & Arcade",
    "home.arcadeDesc": "Spiele klassisches 3D Türkisches Okey, Vita Mahjong, Royal Jewels, UNO, Empire Board, Käsekästchen, Schach, Backgammon, Domino, Remi, Jamb & Royal 777 Slots.",
    "home.arcadeCta": "VIP Arcade betreten",
    "hub.eyebrow": "MITROX · Dauerhafte Lounge",
    "hub.title": "MITROX VIP Gaming & Arcade",
    "hub.subtitle": "Acht spielbare Klassiker mit einem gemeinsamen kostenlosen VIP-Chip-Konto. Rein zum Spaß – kein Echtgeld-Glücksspiel.",
    "hub.vipChips": "VIP-Chips",
    "hub.virtualNote": "Nur gratis virtuelle Chips · Kein Echtgeld",
    "hub.refill": "Aufladen +2.500",
    "hub.playNow": "Jetzt spielen",
    "hub.backToHub": "Alle 8 VIP-Spiele",
    "hub.allGames": "Alle VIP-Spiele",
    "hub.bonusTitle": "Weitere Royal-Salon-Tische",
    "hub.communityCorner": "Community-Spaß-Ecke",
    "fun.eyebrow": "FUN · MITROX STUDIO",
    "fun.title": "Spiel jeden Tag ein bisschen",
    "fun.subtitle": "Öffne das komplette MITROX VIP Gaming & Arcade oder genieße tägliche Überraschungen, Quiz, Gedichte und Monats-Challenges.",
    "okey.title": "Türkisches Okey VIP",
    "okey.gosterge": "Anzeiger (Gösterge)",
    "okey.okeyWild": "Okey Joker",
    "okey.yourTurnDraw": "Du bist dran — ziehe vom Mittelstapel oder links abgeworfen.",
    "okey.yourTurnDiscard": "Du bist dran — ziehe 1 Stein rechts in die Ablage oder auf die Mitte zum Beenden.",
    "okey.newRound": "Neue Runde",
    "okey.sortRuns": "Reihe 1-2-3",
    "okey.sortSets": "Gruppe 7-7-7",
    "okey.sortPairs": "Paare",
    "okey.finishHint": "15. Stein zum Beenden",
    "okey.discardHint": "Hier ablegen",
    "okey.drawHint": "Ziehen",
    "okey.tip": "Steine frei auf beide Ebenen ziehen · Doppeltipp dreht einen Stein um",
  },
  BHS: {
    "ui.name": "Ime",
    "ui.uploading": "Šalje se…",
    "ui.post": "Objavi",
    "ui.loading": "Učitavanje…",
    "ui.empty": "Još nema objava. Budi prvi komšija koji dijeli!",
    "ui.save": "Sačuvaj",
    "ui.close": "Zatvori",
    "nav.worlds": "Svjetovi",
    "nav.gaming": "VIP Igre",
    "nav.chat": "Chat",
    "nav.photos": "Fotografije",
    "nav.hangouts": "Druženja",
    "nav.video": "Video",
    "nav.fun": "Zabava",
    "nav.community": "Zajednica",
    "drawer.title": "SEITENPANEL",
    "drawer.featured": "Istaknuti Portal",
    "drawer.omnariumDesc": "Istraži MITROX Omnarium ekosistem, kreativne alate i kurirane sadržaje.",
    "drawer.omnariumCta": "Otvori Omnarium",
    "drawer.sections": "See & Enjoy Sekcije",
    "drawer.vipGames": "8 VIP Igara",
    "drawer.profile": "Ime komšije",
    "home.arcadeKicker": "Stalni Salon · Besplatni VIP Žetoni",
    "home.arcadeTitle": "MITROX VIP Gaming & Arcade",
    "home.arcadeDesc": "Igraj 3D Turski Okey, Vita Mahjong, Royal Jewels, UNO, Empire tablu, Tačkice, Šah, Tavlu, Domino, Remi, Jamb i Royal 777 Slotove.",
    "home.arcadeCta": "Uđi u VIP Arkadu",
    "hub.vipChips": "VIP Žetoni",
    "hub.virtualNote": "Samo besplatni virtualni žetoni · Bez pravog novca",
    "hub.refill": "Dopuna +2.500",
    "hub.playNow": "Igraj sada",
    "hub.backToHub": "Svih 8 VIP Igara",
    "hub.bonusTitle": "Dodatni Royal Stolovi",
    "hub.communityCorner": "Kutak za zajednicu",
    "fun.eyebrow": "ZABAVA · MITROX STUDIO",
    "fun.title": "Igraj pomalo svaki dan",
    "okey.newRound": "Nova runda",
    "okey.sortRuns": "Niz 1-2-3",
    "okey.sortSets": "Grupa 7-7-7",
    "okey.sortPairs": "Parovi",
    "okey.discardHint": "Odbaci ovdje",
    "okey.drawHint": "Vuci",
    "okey.tip": "Prevlači pločice na oba reda · Dvostruki klik okreće pločicu naopako",
  },
  TR: {
    "ui.name": "İsim",
    "ui.uploading": "Yükleniyor…",
    "ui.post": "Paylaş",
    "ui.loading": "Yükleniyor…",
    "ui.empty": "Henüz gönderi yok. İlk paylaşan sen ol!",
    "ui.save": "Kaydet",
    "ui.close": "Kapat",
    "nav.worlds": "Dünyalar",
    "nav.gaming": "VIP Oyun",
    "nav.chat": "Sohbet",
    "nav.photos": "Fotoğraflar",
    "nav.hangouts": "Buluşmalar",
    "nav.video": "Video",
    "nav.fun": "Eğlence",
    "nav.community": "Topluluk",
    "drawer.title": "SEITENPANEL",
    "drawer.featured": "Öne Çıkan Portal",
    "drawer.omnariumDesc": "MITROX Omnarium ekosistemini, yaratıcı araçları ve özel dünyaları keşfet.",
    "drawer.omnariumCta": "Omnarium'u Aç",
    "drawer.sections": "See & Enjoy Bölümleri",
    "drawer.vipGames": "8 VIP Oyun",
    "drawer.profile": "Komşu Rozeti",
    "home.arcadeKicker": "Kalıcı Salon · Ücretsiz VIP Çip",
    "home.arcadeTitle": "MITROX VIP Gaming & Arcade",
    "home.arcadeDesc": "Klasik 3D Türk Okey, Vita Mahjong, Royal Jewels, UNO, Empire, Nokta & Kutu, Satranç, Tavla, Domino, Remi, Jamb ve Royal 777 Slot oyna.",
    "home.arcadeCta": "VIP Salona Gir",
    "hub.vipChips": "VIP Çip",
    "hub.virtualNote": "Yalnızca ücretsiz sanal çip · Gerçek para yok",
    "hub.refill": "+2.500 Yükle",
    "hub.playNow": "Hemen Oyna",
    "hub.backToHub": "Tüm 8 VIP Oyun",
    "hub.bonusTitle": "Diğer Royal Masalar",
    "hub.communityCorner": "Topluluk Köşesi",
    "fun.eyebrow": "EĞLENCE · MITROX STUDIO",
    "fun.title": "Her gün biraz oyna",
    "okey.title": "Klasik Türk Okey VIP",
    "okey.gosterge": "Gösterge",
    "okey.okeyWild": "Okey Taşı",
    "okey.yourTurnDraw": "Sıra sende — ortadan veya soldaki taş yığınından çek.",
    "okey.yourTurnDiscard": "Sıra sende — 1 taşı sağ köşeye at veya bitirmek için ortaya bırak.",
    "okey.newRound": "Yeni El",
    "okey.sortRuns": "Seri 1-2-3",
    "okey.sortSets": "Per 7-7-7",
    "okey.sortPairs": "Çift Diz",
    "okey.finishHint": "Bitirmek için ortaya at",
    "okey.discardHint": "Buraya At",
    "okey.drawHint": "Çek",
    "okey.tip": "Taşları iki sırada sürükle · Çift tıklayarak taşı ters çevir",
  },
  ES: {
    "ui.name": "Nombre",
    "ui.post": "Publicar",
    "ui.save": "Guardar",
    "ui.close": "Cerrar",
    "nav.worlds": "Mundos",
    "nav.gaming": "VIP Juegos",
    "nav.chat": "Chat",
    "nav.photos": "Fotos",
    "nav.hangouts": "Quedadas",
    "nav.video": "Vídeo",
    "nav.fun": "Ocio",
    "nav.community": "Comunidad",
    "drawer.featured": "Portal Destacado",
    "drawer.omnariumCta": "Abrir Omnarium",
    "drawer.sections": "Secciones See & Enjoy",
    "drawer.vipGames": "8 Juegos VIP",
    "home.arcadeKicker": "Salón Permanente · Fichas Gratis",
    "home.arcadeCta": "Entrar al Arcade VIP",
    "hub.vipChips": "Fichas VIP",
    "hub.virtualNote": "Solo fichas virtuales gratis · Sin dinero real",
    "hub.refill": "Recargar +2.500",
    "hub.playNow": "Jugar ahora",
    "hub.backToHub": "Los 8 Juegos VIP",
    "okey.newRound": "Nueva ronda",
    "okey.discardHint": "Descartar aquí",
    "okey.drawHint": "Robar",
  },
  AR: {
    "ui.name": "الاسم",
    "ui.post": "نشر",
    "ui.save": "حفظ",
    "ui.close": "إغلاق",
    "nav.worlds": "العوالم",
    "nav.gaming": "ألعاب VIP",
    "nav.chat": "دردشة",
    "nav.photos": "صور",
    "nav.hangouts": "لقاءات",
    "nav.video": "فيديو",
    "nav.fun": "ترفيه",
    "nav.community": "المجتمع",
    "drawer.title": "القائمة الجانبية",
    "drawer.featured": "بوابة مميزة",
    "drawer.omnariumCta": "افتح أومناريوم",
    "drawer.sections": "أقسام See & Enjoy",
    "drawer.vipGames": "8 ألعاب VIP",
    "home.arcadeKicker": "صالة دائمة · فيشات مجانية",
    "home.arcadeCta": "دخول صالة VIP",
    "hub.vipChips": "فيشات VIP",
    "hub.virtualNote": "فيشات افتراضية مجانية فقط · بدون مال حقيقي",
    "hub.refill": "شحن +2,500",
    "hub.playNow": "العب الآن",
    "hub.backToHub": "جميع ألعاب VIP الـ 8",
    "okey.newRound": "جولة جديدة",
    "okey.discardHint": "ارمِ هنا",
    "okey.drawHint": "اسحب",
  },
  PL: {
    "ui.name": "Imię",
    "ui.post": "Opublikuj",
    "ui.save": "Zapisz",
    "ui.close": "Zamknij",
    "nav.worlds": "Światy",
    "nav.gaming": "VIP Gry",
    "nav.chat": "Czat",
    "nav.photos": "Zdjęcia",
    "nav.hangouts": "Spotkania",
    "nav.video": "Wideo",
    "nav.fun": "Zabawa",
    "nav.community": "Społeczność",
    "drawer.featured": "Polecany Portal",
    "drawer.omnariumCta": "Otwórz Omnarium",
    "drawer.sections": "Sekcje See & Enjoy",
    "drawer.vipGames": "8 Gier VIP",
    "home.arcadeKicker": "Stały Salon · Darmowe Żetony",
    "home.arcadeCta": "Wejdź do Arcade VIP",
    "hub.vipChips": "Żetony VIP",
    "hub.virtualNote": "Tylko darmowe wirtualne żetony · Bez prawdziwych pieniędzy",
    "hub.refill": "Doładuj +2 500",
    "hub.playNow": "Graj teraz",
    "hub.backToHub": "Wszystkie 8 Gier VIP",
    "okey.newRound": "Nowa runda",
    "okey.discardHint": "Odrzuć tutaj",
    "okey.drawHint": "Dobierz",
  },
  RU: {
    "ui.name": "Имя",
    "ui.post": "Опубликовать",
    "ui.save": "Сохранить",
    "ui.close": "Закрыть",
    "nav.worlds": "Миры",
    "nav.gaming": "VIP Игры",
    "nav.chat": "Чат",
    "nav.photos": "Фото",
    "nav.hangouts": "Встречи",
    "nav.video": "Видео",
    "nav.fun": "Развлечения",
    "nav.community": "Сообщество",
    "drawer.featured": "Избранный портал",
    "drawer.omnariumCta": "Открыть Omnarium",
    "drawer.sections": "Разделы See & Enjoy",
    "drawer.vipGames": "8 VIP Игр",
    "home.arcadeKicker": "Постоянный зал · Бесплатные фишки",
    "home.arcadeCta": "Войти в VIP Аркаду",
    "hub.vipChips": "VIP Фишки",
    "hub.virtualNote": "Только бесплатные виртуальные фишки · Без реальных денег",
    "hub.refill": "Пополнить +2 500",
    "hub.playNow": "Играть",
    "hub.backToHub": "Все 8 VIP Игр",
    "okey.newRound": "Новый раунд",
    "okey.discardHint": "Сбросить сюда",
    "okey.drawHint": "Взять",
  },
};

interface LanguageContextValue {
  language: AppLanguage;
  setLanguage: (lang: AppLanguage) => void;
  t: (key: string) => string;
}

const STORAGE_KEY = "see-enjoy-lang-v1";

const LanguageContext = createContext<LanguageContextValue>({
  language: "DE",
  setLanguage: () => {},
  t: (key) => BASE_EN[key] || key,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<AppLanguage>("DE");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "BS") {
        setLanguageState("BHS");
        localStorage.setItem(STORAGE_KEY, "BHS");
      } else if (saved && VALID_CODES.has(saved)) {
        setLanguageState(saved as AppLanguage);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = language === "BHS" ? "bs" : language.toLowerCase();
      document.documentElement.dir = language === "AR" ? "rtl" : "ltr";
    }
  }, [language]);

  const setLanguage = (lang: AppLanguage) => {
    setLanguageState(lang);
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // ignore
    }
  };

  const t = (key: string) => DICT[language]?.[key] || BASE_EN[key] || key;

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}

export function useLang() {
  return useContext(LanguageContext);
}
