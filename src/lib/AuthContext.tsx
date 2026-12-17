import React, { createContext, useContext, useEffect, useState } from "react";

interface UserProfile {
  name: string;
  city: string;
  languages: string;
}

interface AuthContextValue {
  user: UserProfile;
  updateProfile: (partial: Partial<UserProfile>) => void;
}

const DEFAULT_USER: UserProfile = {
  name: "Neighbour",
  city: "Vienna · District 07",
  languages: "EN / DE / BS",
};

const STORAGE_KEY = "see-enjoy-profile-v1";

const AuthContext = createContext<AuthContextValue>({
  user: DEFAULT_USER,
  updateProfile: () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile>(DEFAULT_USER);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          setUser({ ...DEFAULT_USER, ...parsed });
        }
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const updateProfile = (partial: Partial<UserProfile>) => {
    setUser((prev) => {
      const next = { ...prev, ...partial };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  return (
    <AuthContext.Provider value={{ user, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
