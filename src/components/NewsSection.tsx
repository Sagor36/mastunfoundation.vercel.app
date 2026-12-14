import { useState } from 'react';
import type { Language, NewsItem } from '../types.ts';
import { ResilientImage } from './ResilientImage.tsx';

interface NewsSectionProps {
  lang: Language;
  stories: NewsItem[];
  onSelectArticle: (item: NewsItem) => void;
}

export function NewsSection({ lang, stories, onSelectArticle }: NewsSectionProps) {
  const [visibleCount, setVisibleCount] = useState(3);
  const displayed = stories.slice(0, visibleCount);
  const hasMore = visibleCount < stories.length;

  return (
    <section id="news-section" className="max-w-[1160px] mx-auto px-4 pt-10 pb-6">
      <div className="text-center mb-8">
        <h2 className="inline-block text-xl sm:text-2xl font-bold text-[#0B70B8] border-b-2 border-[#0B70B8] pb-1.5">
          {lang === 'bn' ? 'নিউজ & স্টোরিজ' : 'News & Stories'}
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {displayed.map((item) => {
          const title = lang === 'bn' ? item.titleBn : item.titleEn;
          const summary = lang === 'bn' ? item.summaryBn : item.summaryEn;
          return (
            <article
              key={item.id}
              className="bg-white border border-slate-200 rounded-md overflow-hidden flex flex-col shadow-xs hover:shadow-md transition-shadow"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100">
                <ResilientImage
                  src={item.imageUrl}
                  alt={title}
                  fallbackTitle={title}
                  className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-300"
                />
              </div>

              <div className="p-4 flex-1 flex flex-col">
                <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 mb-1.5">
                  <span>{item.publishedDate}</span>
                  {item.isDemo && (
                    <span>
                      {lang === 'bn' ? 'নমুনা প্রতিবেদন · Sample' : 'Sample Story'}
                    </span>
                  )}
                </div>
                <h3 className="text-sm sm:text-[15px] font-bold text-slate-900 mb-2 line-clamp-2 leading-snug">
                  {title}
                </h3>
                <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed line-clamp-3 mb-4 flex-1">
                  {summary}
                </p>

                <button
                  type="button"
                  onClick={() => onSelectArticle(item)}
                  className="w-full py-2 px-4 bg-[#0B70B8] hover:bg-[#095a94] text-white text-sm font-semibold rounded transition-colors cursor-pointer"
                >
                  {lang === 'bn' ? 'বিস্তারিত দেখুন' : 'View Details'}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {stories.length > 3 && (
        <div className="text-center mt-8">
          <button
            type="button"
            onClick={() =>
              setVisibleCount((prev) => (hasMore ? prev + 3 : 3))
            }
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
        </div>
      )}
    </section>
  );
}
