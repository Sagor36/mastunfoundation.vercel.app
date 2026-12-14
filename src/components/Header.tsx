import { useState } from 'react';
import { Menu, User, X } from 'lucide-react';
import type { AppView, Language } from '../types.ts';
import { MastulLogo } from './MastulLogo.tsx';

interface HeaderProps {
  lang: Language;
  onToggleLang: (lang: Language) => void;
  currentView: AppView;
  onNavigate: (view: AppView, sectionId?: string) => void;
  isAdminSignedIn: boolean;
}

export function Header({
  lang,
  onToggleLang,
  currentView,
  onNavigate,
  isAdminSignedIn,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { id: 'hero-section', bn: 'হোম', en: 'Home' },
    { id: 'projects-section', bn: 'কার্যক্রমসমূহ', en: 'Programs' },
    { id: 'about-trigger', bn: 'মাস্তুন সম্পর্কে', en: 'About MASTUN' },
    { id: 'news-section', bn: 'নিউজ & স্টোরিজ', en: 'News & Stories' },
    { id: 'contact-trigger', bn: 'যোগাযোগ', en: 'Contact' },
  ];

  const handleLinkClick = (id: string) => {
    setMobileOpen(false);
    onNavigate('home', id);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200/80 shadow-xs">
      <div className="max-w-[1160px] mx-auto px-4 h-16 flex items-center justify-between gap-4">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('home', 'hero-section')}
          className="text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B70B8] rounded"
          aria-label="MASTUN Foundation Home"
        >
          <MastulLogo />
        </button>

        {/* Zone 2: Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-6 text-[15px] font-medium text-slate-700">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleLinkClick(item.id)}
              className="hover:text-[#0B70B8] transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-[#0B70B8] cursor-pointer"
            >
              {lang === 'bn' ? item.bn : item.en}
            </button>
          ))}
        </nav>

        {/* Zone 3: Language Switcher, Admin User Icon, Donate CTA */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div
            className="inline-flex rounded border border-[#0B70B8] overflow-hidden text-xs font-semibold"
            role="group"
            aria-label="Language switcher"
          >
            <button
              type="button"
              onClick={() => onToggleLang('bn')}
              className={`px-2.5 py-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                lang === 'bn'
                  ? 'bg-[#0B70B8] text-white'
                  : 'bg-white text-[#0B70B8] hover:bg-sky-50'
              }`}
            >
              বাং
            </button>
            <button
              type="button"
              onClick={() => onToggleLang('en')}
              className={`px-2.5 py-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                lang === 'en'
                  ? 'bg-[#0B70B8] text-white'
                  : 'bg-white text-[#0B70B8] hover:bg-sky-50'
              }`}
            >
              EN
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onNavigate(currentView === 'admin' ? 'home' : 'admin');
            }}
            title={
              lang === 'bn'
                ? 'অ্যাডমিন প্যানেল'
                : 'Admin Dashboard'
            }
            aria-label={lang === 'bn' ? 'অ্যাডমিন প্যানেল' : 'Admin Dashboard'}
            className={`w-9 h-9 rounded-md border flex items-center justify-center transition-colors cursor-pointer ${
              currentView === 'admin' || isAdminSignedIn
                ? 'bg-sky-50 border-[#0B70B8] text-[#0B70B8]'
                : 'border-slate-200 text-slate-600 hover:text-[#0B70B8] hover:border-[#0B70B8]'
            }`}
          >
            <User className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => handleLinkClick('donation-form')}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 bg-[#0B70B8] hover:bg-[#095a94] text-white text-sm font-semibold rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {lang === 'bn' ? 'অনুদান দিন' : 'Donate'}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden w-9 h-9 rounded-md border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-50 cursor-pointer"
            aria-label="Toggle Menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleLinkClick(item.id)}
              className="block w-full text-left px-3 py-2.5 rounded-md text-sm font-medium text-slate-700 hover:bg-sky-50 hover:text-[#0B70B8]"
            >
              {lang === 'bn' ? item.bn : item.en}
            </button>
          ))}
          <div className="pt-2 border-t border-slate-100 flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleLinkClick('donation-form')}
              className="flex-1 py-2.5 px-4 bg-[#0B70B8] text-white text-sm font-semibold rounded text-center"
            >
              {lang === 'bn' ? 'অনুদান দিন' : 'Donate Now'}
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onNavigate('admin');
              }}
              className="py-2.5 px-4 border border-slate-300 text-slate-700 text-sm font-semibold rounded"
            >
              {lang === 'bn' ? 'অ্যাডমিন' : 'Admin'}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
