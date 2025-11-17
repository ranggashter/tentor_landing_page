// content/ContentContext.tsx
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { Content, fetchContent } from './content';

const defaultContent: Content = {};

type ContentContextType = {
  content: Content;
  refresh: () => Promise<void>;
  setLocal: (c: Partial<Content>) => void;
  loading: boolean;
  error: string | null;
};

const ContentContext = createContext<ContentContextType | undefined>(undefined);

export const ContentProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [content, setContent] = useState<Content>(defaultContent);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      console.log('Loading content...');
      const data = await fetchContent();
      console.log('Content loaded:', data);
      setContent(data || {});
    } catch (e) {
      const errorMessage = e instanceof Error ? e.message : 'Failed to load content';
      console.error('Failed to load content', e);
      setError(errorMessage);
      // Tetap set default content agar aplikasi tidak crash
      setContent(defaultContent);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const value = useMemo(() => ({
    content,
    refresh: load,
    setLocal: (c: Partial<Content>) => setContent((prev) => ({ ...prev, ...c })),
    loading,
    error,
  }), [content, loading, error]);

  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
};

export function useContent() {
  const ctx = useContext(ContentContext);
  if (!ctx) throw new Error('useContent must be used within ContentProvider');
  return ctx;
}