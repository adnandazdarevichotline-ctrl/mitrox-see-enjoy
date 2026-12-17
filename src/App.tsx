import { useEffect } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import { AuthProvider } from "@/lib/AuthContext";
import { LanguageProvider } from "@/components/LanguageContext";
import { NotFound } from "@/components/NotFound";
import HomePage from "@/routes/HomePage";
import WorldPage from "@/routes/WorldPage";
import TilePage from "@/routes/TilePage";
import ChatPage from "@/routes/ChatPage";
import CommunityPage from "@/routes/CommunityPage";
import FunPage from "@/routes/FunPage";
import GamingPage from "@/routes/GamingPage";
import HangoutsPage from "@/routes/HangoutsPage";
import PhotosPage from "@/routes/PhotosPage";
import VideoPage from "@/routes/VideoPage";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <AuthProvider>
      <LanguageProvider>
        <BrowserRouter>
          <ScrollToTop />
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/c/:category" element={<WorldPage />} />
            <Route path="/c/:category/:tile" element={<TilePage />} />
            <Route path="/chat" element={<ChatPage />} />
            <Route path="/community" element={<CommunityPage />} />
            <Route path="/fun" element={<FunPage />} />
            <Route path="/gaming" element={<GamingPage />} />
            <Route path="/hangouts" element={<HangoutsPage />} />
            <Route path="/photos" element={<PhotosPage />} />
            <Route path="/video" element={<VideoPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
          <Toaster />
        </BrowserRouter>
      </LanguageProvider>
    </AuthProvider>
  );
}
