import { useState, useEffect } from 'react';
import FaviconService from '@/services/faviconService';

interface Props {
  url: string;
  size?: number;
  fallback?: string;
  className?: string;
}

export default function Favicon({ url, size = 20, fallback, className = '' }: Props) {
  const [faviconUrl, setFaviconUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const loadFavicon = async () => {
      setIsLoading(true);
      try {
        const favicon = await FaviconService.getFavicon(url);
        if (mounted) {
          setFaviconUrl(favicon);
          setIsLoading(false);
        }
      } catch (error) {
        console.error('Failed to load favicon:', error);
        if (mounted) {
          setIsLoading(false);
        }
      }
    };

    loadFavicon();

    return () => {
      mounted = false;
    };
  }, [url]);

  if (isLoading) {
    return (
      <div
        className={`rounded flex-shrink-0 ${className}`}
        style={{
          width: size,
          height: size,
          backgroundColor: 'var(--border)',
        }}
      />
    );
  }

  if (faviconUrl) {
    return (
      <img
        src={faviconUrl}
        alt=""
        className={`rounded flex-shrink-0 ${className}`}
        style={{
          width: size,
          height: size,
        }}
      />
    );
  }

  // Fallback: show first letter or emoji
  return (
    <div
      className={`rounded flex items-center justify-center flex-shrink-0 text-white font-semibold ${className}`}
      style={{
        width: size,
        height: size,
        backgroundColor: 'var(--accent)',
        fontSize: size * 0.6,
      }}
    >
      {fallback ? fallback.charAt(0).toUpperCase() : '🌐'}
    </div>
  );
}
