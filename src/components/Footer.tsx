import { Mail, MapPin, Phone } from 'lucide-react';
import type { Language, SiteSettings } from '../types.ts';
import { MastulLogo } from './MastulLogo.tsx';

interface FooterProps {
  lang: Language;
  settings: SiteSettings;
  onNavigateSection: (sectionId: string) => void;
  onOpenInquiry: (type: 'volunteer' | 'membership' | 'career' | 'contact') => void;
  onOpenInfoModal: (kind: 'about' | 'members' | 'privacy' | 'terms') => void;
}

export function Footer({
  lang,
  settings,
  onNavigateSection,
  onOpenInquiry,
  onOpenInfoModal,
}: FooterProps) {
  const cleanWhatsapp =
    settings.whatsappNumber.replace(/[^0-9]/g, '') || '8801402899185';
  const cleanTel = settings.phone.replace(/[^0-9+]/g, '') || '+8801402899185';

  return (
    <>
      <footer className="bg-[#0B3C68] text-slate-100 mt-8 border-t border-[#092f52]">
        <div className="max-w-[1160px] mx-auto px-4 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Column 1: Organization Information */}
          <div className="space-y-4">
            <MastulLogo inverted />
            <p className="text-xs sm:text-[13px] text-sky-100/90 leading-relaxed">
              {lang === 'bn' ? settings.orgDescriptionBn : settings.orgDescriptionEn}
            </p>
            <div className="space-y-2 text-xs text-sky-100/90">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#FACC15] shrink-0 mt-0.5" />
                <span>{lang === 'bn' ? settings.addressBn : settings.addressEn}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#FACC15] shrink-0" />
                <a
                  href={`tel:${cleanTel}`}
                  className="tabular-nums hover:text-[#FACC15] transition-colors"
                >
                  {settings.phone}
                </a>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#FACC15] shrink-0" />
                <a
                  href={`mailto:${settings.email}`}
                  className="break-all hover:text-[#FACC15] transition-colors"
                >
                  {settings.email}
                </a>
              </div>
            </div>
          </div>

          {/* Column 2: Menu */}
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4 border-b border-white/15 pb-2">
              {lang === 'bn' ? 'মেনু' : 'Menu'}
            </h3>
            <ul className="space-y-2.5 text-sm text-sky-100/90">
              <li>
                <button
                  type="button"
                  onClick={() => onOpenInfoModal('about')}
                  className="hover:text-[#FACC15] transition-colors cursor-pointer"
                >
                  {lang === 'bn' ? 'আমাদের সম্পর্কে' : 'About'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection('projects-section')}
                  className="hover:text-[#FACC15] transition-colors cursor-pointer"
                >
                  {lang === 'bn' ? 'কার্যক্রমসমূহ' : 'Activities'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenInfoModal('members')}
                  className="hover:text-[#FACC15] transition-colors cursor-pointer"
                >
                  {lang === 'bn' ? 'সদস্যবৃন্দ' : 'Members'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection('news-section')}
                  className="hover:text-[#FACC15] transition-colors cursor-pointer"
                >
                  {lang === 'bn' ? 'নিউজ & স্টোরিজ' : 'News & Stories'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection('activity-gallery-section')}
                  className="hover:text-[#FACC15] transition-colors cursor-pointer"
                >
                  {lang === 'bn' ? 'কার্যক্রম গ্যালারি' : 'Activity Gallery'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection('mastul-news-section')}
                  className="hover:text-[#FACC15] transition-colors cursor-pointer"
                >
                  {lang === 'bn' ? 'মাস্তুন নিউজ' : 'MASTUN News'}
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Join Us */}
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4 border-b border-white/15 pb-2">
              {lang === 'bn' ? 'যুক্ত হোন' : 'Join Us'}
            </h3>
            <ul className="space-y-2.5 text-sm text-sky-100/90">
              <li>
                <button
                  type="button"
                  onClick={() => onOpenInquiry('volunteer')}
                  className="hover:text-[#FACC15] transition-colors cursor-pointer"
                >
                  {lang === 'bn' ? 'স্বেচ্ছাসেবক হন' : 'Volunteer'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection('donation-form')}
                  className="hover:text-[#FACC15] transition-colors cursor-pointer"
                >
                  {lang === 'bn' ? 'অনুদান' : 'Donation'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenInquiry('membership')}
                  className="hover:text-[#FACC15] transition-colors cursor-pointer"
                >
                  {lang === 'bn' ? 'সদস্যপদ' : 'Membership'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenInquiry('career')}
                  className="hover:text-[#FACC15] transition-colors cursor-pointer"
                >
                  {lang === 'bn' ? 'ক্যারিয়ার সুযোগ' : 'Career Opportunities'}
                </button>
              </li>
            </ul>
          </div>

          {/* Column 4: Other */}
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4 border-b border-white/15 pb-2">
              {lang === 'bn' ? 'অন্যান্য' : 'Other'}
            </h3>
            <ul className="space-y-2.5 text-sm text-sky-100/90">
              <li>
                <button
                  type="button"
                  onClick={() => onOpenInquiry('contact')}
                  className="hover:text-[#FACC15] transition-colors cursor-pointer"
                >
                  {lang === 'bn' ? 'যোগাযোগ' : 'Contact'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenInfoModal('privacy')}
                  className="hover:text-[#FACC15] transition-colors cursor-pointer"
                >
                  {lang === 'bn' ? 'প্রাইভেসি পলিসি' : 'Privacy Policy'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenInfoModal('terms')}
                  className="hover:text-[#FACC15] transition-colors cursor-pointer"
                >
                  {lang === 'bn' ? 'শর্তাবলী' : 'Terms & Conditions'}
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Copyright Bar */}
        <div className="bg-[#072B4C] border-t border-white/10 py-4 px-4">
          <div className="max-w-[1160px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-sky-200/85">
            <span>
              {lang === 'bn'
                ? '© ২০২৬ মাস্তুন ফাউন্ডেশন। সর্বস্বত্ব সংরক্ষিত।'
                : '© 2026 MASTUN Foundation. All rights reserved.'}
            </span>
            <span>
              {lang === 'bn'
                ? 'মানবতার সেবায় ২০১২ সাল থেকে'
                : 'Working for humanity since 2012'}
            </span>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp Link */}
      <div className="fixed bottom-4 right-4 z-30">
        <a
          href={`https://wa.me/${cleanWhatsapp}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`WhatsApp: ${settings.whatsappNumber || '+880 1402-899185'}`}
          title={`WhatsApp: ${settings.whatsappNumber || '+880 1402-899185'}`}
          className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-full bg-[#25D366] hover:bg-[#1ebe5d] text-white shadow-lg transition-transform hover:scale-105 text-xs font-bold tabular-nums"
        >
          <svg className="w-5 h-5 fill-current shrink-0" viewBox="0 0 24 24">
            <path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.766.469 3.484 1.344 5l-1.406 5.156 5.281-1.375c1.469.797 3.125 1.219 4.75 1.219 5.516 0 9.969-4.453 9.969-9.969S17.547 2 12.031 2zm5.813 14.125c-.25.703-1.438 1.344-2 1.422-.516.078-1.172.109-1.891-.125-.438-.141-1-.328-1.719-.641-3.016-1.297-4.984-4.344-5.141-4.547-.141-.203-1.219-1.625-1.219-3.094 0-1.469.766-2.188 1.047-2.484.266-.297.594-.375.797-.375h.563c.188 0 .438-.078.672.5.25.609.859 2.094.938 2.25.078.156.125.344.016.547-.094.203-.156.328-.313.5-.156.172-.328.391-.469.531-.156.156-.313.328-.141.641.172.297.781 1.297 1.672 2.094 1.156 1.031 2.125 1.344 2.438 1.5.297.141.484.125.656-.078.188-.203.766-.891.969-1.203.203-.297.406-.25.688-.156.281.109 1.797.844 2.109 1 .313.156.516.234.594.359.078.141.078.797-.172 1.5z" />
          </svg>
          <span className="hidden sm:inline">
            {settings.whatsappNumber || '+880 1402-899185'}
          </span>
        </a>
      </div>
    </>
  );
}
