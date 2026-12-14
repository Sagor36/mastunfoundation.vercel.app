import { ChevronRight } from 'lucide-react';
import type { Language } from '../types.ts';
import { ResilientImage } from './ResilientImage.tsx';

interface HeroBannerProps {
  lang: Language;
  onDonateClick: () => void;
}

export function HeroBanner({ lang, onDonateClick }: HeroBannerProps) {
  return (
    <section id="hero-section" className="max-w-[1160px] mx-auto px-4 pt-3">
      <div className="relative w-full min-h-[260px] sm:min-h-[340px] lg:min-h-[410px] rounded-sm overflow-hidden bg-[#0B70B8] shadow-xs">
        {/* Humanitarian Background Photo */}
        <div className="absolute inset-0">
          <ResilientImage
            src="/src/assets/images/hero_humanitarian_service_1797191260302.jpg"
            alt={
              lang === 'bn'
                ? 'মাস্তুন ফাউন্ডেশনের মানবিক সহায়তা ও অ্যাম্বুলেন্স সেবা'
                : 'MASTUN Foundation humanitarian relief and community service'
            }
            className="w-full h-full object-cover object-left"
          />
          {/* Subtle readability scrim on mobile */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#064372]/90 via-[#08548f]/65 to-transparent md:hidden" />
        </div>

        {/* Blue Curved Overlay on Desktop & Tablet matching reference */}
        <svg
          className="hidden md:block absolute inset-y-0 right-0 h-full w-[72%] lg:w-[66%] pointer-events-none"
          viewBox="0 0 800 420"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="mastulHeroBlue" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#0E7BC4" stopOpacity="0.88" />
              <stop offset="55%" stopColor="#0B66A8" stopOpacity="0.96" />
              <stop offset="100%" stopColor="#074B80" stopOpacity="1" />
            </linearGradient>
          </defs>
          <path
            d="M170,0 C85,125 60,295 160,420 L800,420 L800,0 Z"
            fill="url(#mastulHeroBlue)"
          />
          <path
            d="M195,0 C110,125 85,295 185,420"
            stroke="#38BDF8"
            strokeOpacity="0.45"
            strokeWidth="3"
            fill="none"
          />
        </svg>

        {/* Right-Side Content Overlay */}
        <div className="relative z-10 h-full min-h-[260px] sm:min-h-[340px] lg:min-h-[410px] flex flex-col justify-between p-6 sm:p-8 lg:p-11">
          {/* Top-right brand badge matching reference */}
          <div className="flex justify-end">
            <div className="text-right">
              <div className="text-white font-extrabold tracking-tight text-sm sm:text-base leading-none">
                MASTUN
              </div>
              <div className="text-sky-200 text-[10px] tracking-[0.2em] uppercase">
                Foundation
              </div>
            </div>
          </div>

          {/* Main Headline & Donate CTA */}
          <div className="md:ml-auto md:w-[56%] lg:w-[52%] text-left md:text-right space-y-2.5 my-auto py-4">
            <h1 className="text-2xl sm:text-3xl lg:text-[38px] font-bold text-white leading-tight [text-wrap:balance] drop-shadow-xs">
              {lang === 'bn'
                ? 'মানবতার কল্যাণে শরীক হোন'
                : 'Stand Together for Humanity'}
            </h1>
            <p className="text-lg sm:text-xl lg:text-[26px] font-bold text-[#FACC15] leading-snug [text-wrap:balance]">
              {lang === 'bn'
                ? 'শিক্ষা, সাদাকা ও জরুরি সহায়তা তহবিলে দান করুন'
                : 'Support Education, Sadaqah & Community Care'}
            </p>
            <p className="text-xs sm:text-sm text-sky-100/95 max-w-md md:ml-auto">
              {lang === 'bn'
                ? 'আপনার সামান্য অনুদান অসহায় মানুষের জীবনে আশার আলো জ্বালাতে পারে।'
                : 'Your contribution helps sustain community education, meals, and urgent care programs.'}
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={onDonateClick}
                className="inline-flex items-center gap-1.5 px-6 py-2.5 bg-[#E11D48] hover:bg-[#BE123C] text-white text-sm font-bold tracking-wide rounded-full shadow-md transition-transform active:scale-95 cursor-pointer"
              >
                <span>{lang === 'bn' ? 'DONATE NOW' : 'DONATE NOW'}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="hidden md:block" />
        </div>
      </div>
    </section>
  );
}
