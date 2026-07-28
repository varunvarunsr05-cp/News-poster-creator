import { createContext, useContext, useState, useEffect, useCallback, useMemo } from "react";

const HistoryContext = createContext(null);
const STORAGE_KEY = "newsposter_history";
const MAX_HISTORY = 30;

export function HistoryProvider({ children }) {
  const [posts, setPosts] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
    } catch {
      // localStorage unavailable — fail silently, in-memory state still works this session
    }
  }, [posts]);

  const savePost = useCallback((post) => {
    setPosts((prev) => {
      const withId = { ...post, id: post.id || `post_${Date.now()}`, savedAt: new Date().toISOString() };
      const withoutDupe = prev.filter((p) => p.id !== withId.id);
      return [withId, ...withoutDupe].slice(0, MAX_HISTORY);
    });
  }, []);

  const removePost = useCallback((id) => {
    setPosts((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const value = useMemo(
    () => ({ posts, savePost, removePost }),
    [posts, savePost, removePost]
  );

  return <HistoryContext.Provider value={value}>{children}</HistoryContext.Provider>;
}

export function useHistory() {
  const ctx = useContext(HistoryContext);
  if (!ctx) throw new Error("useHistory must be used within HistoryProvider");
  return ctx;
}
