import { useState } from 'react';
import { HeartHandshake } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function ResilientImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackTitle,
}: ResilientImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className="w-full h-full bg-gradient-to-br from-sky-50 via-blue-50 to-slate-100 flex flex-col items-center justify-center p-4 text-center">
        <div className="w-11 h-11 rounded-full bg-[#0B70B8]/10 text-[#0B70B8] flex items-center justify-center mb-2">
          <HeartHandshake className="w-5 h-5" />
        </div>
        {fallbackTitle && (
          <span className="text-xs font-medium text-slate-600 line-clamp-2 max-w-[200px]">
            {fallbackTitle}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      loading="lazy"
    />
  );
}
