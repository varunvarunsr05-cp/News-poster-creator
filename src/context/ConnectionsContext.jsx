import { createContext, useContext, useState, useEffect, useCallback, useMemo } from "react";

const ConnectionsContext = createContext(null);
const STORAGE_KEY = "newsposter_connections";

export const PLATFORMS = [
  { id: "instagram", name: "Instagram", fields: ["accessToken", "igUserId"] },
  { id: "facebook", name: "Facebook", fields: ["accessToken", "pageId"] },
  { id: "twitter", name: "Twitter / X", fields: ["apiKey", "apiSecret", "accessToken", "accessSecret"] },
  { id: "linkedin", name: "LinkedIn", fields: ["accessToken", "authorUrn"] },
];

export function ConnectionsProvider({ children }) {
  const [connections, setConnections] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(connections));
    } catch {
      // fail silently if storage is unavailable
    }
  }, [connections]);

  const updateConnection = useCallback((platformId, fields) => {
    setConnections((prev) => ({ ...prev, [platformId]: fields }));
  }, []);

  const disconnect = useCallback((platformId) => {
    setConnections((prev) => {
      const next = { ...prev };
      delete next[platformId];
      return next;
    });
  }, []);

  const isConnected = useCallback(
    (platformId) => {
      const platform = PLATFORMS.find((p) => p.id === platformId);
      const values = connections[platformId];
      if (!platform || !values) return false;
      return platform.fields.every((f) => values[f] && values[f].trim());
    },
    [connections]
  );

  const value = useMemo(
    () => ({ connections, updateConnection, disconnect, isConnected }),
    [connections, updateConnection, disconnect, isConnected]
  );

  return (
    <ConnectionsContext.Provider value={value}>
      {children}
    </ConnectionsContext.Provider>
  );
}

export function useConnections() {
  const ctx = useContext(ConnectionsContext);
  if (!ctx) throw new Error("useConnections must be used within ConnectionsProvider");
  return ctx;
}
