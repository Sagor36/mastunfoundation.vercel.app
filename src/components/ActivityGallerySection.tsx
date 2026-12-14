import { useState } from 'react';
import { ZoomIn } from 'lucide-react';
import type { ActivityPhoto, Language } from '../types.ts';
import { ResilientImage } from './ResilientImage.tsx';

interface ActivityGallerySectionProps {
  lang: Language;
  photos: ActivityPhoto[];
  onSelectPhoto: (photo: ActivityPhoto) => void;
  onDonateClick: () => void;
}

export function ActivityGallerySection({
  lang,
  photos,
  onSelectPhoto,
  onDonateClick,
}: ActivityGallerySectionProps) {
  const [visibleCount, setVisibleCount] = useState(6);
  const displayed = photos.slice(0, visibleCount);
  const hasMore = visibleCount < photos.length;

  return (
    <section
      id="activity-gallery-section"
      className="max-w-[1160px] mx-auto px-4 pt-10 pb-6"
    >
      <div className="text-center mb-8">
        <h2 className="inline-block text-xl sm:text-2xl font-bold text-[#0B70B8] border-b-2 border-[#0B70B8] pb-1.5">
          {lang === 'bn'
            ? 'আমাদের কার্যক্রম সম্পর্কে'
            : 'Our Donation Activities'}
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {displayed.map((photo) => {
          const title = lang === 'bn' ? photo.titleBn : photo.titleEn;
          const desc = lang === 'bn' ? photo.descriptionBn : photo.descriptionEn;

          return (
            <article
              key={photo.id}
              className="bg-white border border-slate-200 rounded-md overflow-hidden flex flex-col shadow-xs hover:shadow-md transition-shadow"
            >
              <button
                type="button"
                onClick={() => onSelectPhoto(photo)}
                className="group relative aspect-[4/3] w-full overflow-hidden bg-slate-100 text-left cursor-pointer"
                aria-label={`${lang === 'bn' ? 'ছবি দেখুন' : 'View photo'}: ${title}`}
              >
                <ResilientImage
                  src={photo.imageUrl}
                  alt={title}
                  fallbackTitle={title}
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors flex items-center justify-center">
                  <div className="w-10 h-10 rounded-full bg-white/90 text-[#0B70B8] opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center shadow-md">
                    <ZoomIn className="w-5 h-5" />
                  </div>
                </div>
              </button>

              <div className="p-3.5 flex-1 flex flex-col">
                <h3 className="text-sm font-bold text-slate-900 line-clamp-2 mb-1">
                  {title}
                </h3>
                {desc && (
                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {desc}
                  </p>
                )}
              </div>
            </article>
          );
        })}
      </div>

      <div className="text-center mt-8">
        {photos.length > 6 ? (
          <button
            type="button"
            onClick={() => setVisibleCount((prev) => (hasMore ? prev + 3 : 6))}
            className="inline-flex items-center justify-center px-6 py-2 bg-[#F97316] hover:bg-[#EA580C] text-white text-sm font-semibold rounded-full shadow-xs transition-colors cursor-pointer"
          >
            {hasMore
              ? lang === 'bn'
                ? 'আরও দেখুন'
                : 'Load More'
              : lang === 'bn'
              ? 'কম দেখুন'
              : 'Show Less'}
          </button>
        ) : (
          <button
            type="button"
            onClick={onDonateClick}
            className="inline-flex items-center justify-center px-6 py-2 bg-[#F97316] hover:bg-[#EA580C] text-white text-sm font-semibold rounded-full shadow-xs transition-colors cursor-pointer"
          >
            {lang === 'bn' ? 'এখনই দান করুন' : 'Donate Now'}
          </button>
        )}
      </div>
    </section>
  );
}
