import { useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { submitInquiry } from '../lib/firestoreService.ts';
import type { ActivityPhoto, Language, NewsItem, SiteSettings } from '../types.ts';
import { ResilientImage } from './ResilientImage.tsx';

interface ArticleModalProps {
  lang: Language;
  article: NewsItem | null;
  onClose: () => void;
}

export function ArticleModal({ lang, article, onClose }: ArticleModalProps) {
  if (!article) return null;
  const title = lang === 'bn' ? article.titleBn : article.titleEn;
  const content = lang === 'bn' ? article.contentBn : article.contentEn;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-xl border border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative aspect-[16/9] w-full bg-slate-100">
          <ResilientImage
            src={article.imageUrl}
            alt={title}
            fallbackTitle={title}
            className="w-full h-full object-cover"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/95 text-slate-800 hover:bg-white flex items-center justify-center shadow cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="flex items-center gap-3 text-xs text-slate-500">
            <span>{article.publishedDate}</span>
            <span>·</span>
            <span>
              {article.type === 'story'
                ? lang === 'bn'
                  ? 'নিউজ & স্টোরিজ'
                  : 'News & Stories'
                : lang === 'bn'
                ? 'মাস্তুন নিউজ'
                : 'MASTUN News'}
            </span>
            {article.isDemo && (
              <>
                <span>·</span>
                <span className="font-medium text-amber-700">
                  {lang === 'bn' ? 'নমুনা প্রতিবেদন (Sample)' : 'Sample / Demo'}
                </span>
              </>
            )}
          </div>

          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 leading-snug">
            {title}
          </h2>

          <p className="text-sm sm:text-[15px] text-slate-700 whitespace-pre-line leading-relaxed">
            {content}
          </p>
        </div>
      </div>
    </div>
  );
}

interface ActivityPhotoModalProps {
  lang: Language;
  photo: ActivityPhoto | null;
  onClose: () => void;
}

export function ActivityPhotoModal({ lang, photo, onClose }: ActivityPhotoModalProps) {
  if (!photo) return null;
  const title = lang === 'bn' ? photo.titleBn : photo.titleEn;
  const desc = lang === 'bn' ? photo.descriptionBn : photo.descriptionEn;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl max-w-3xl w-full overflow-hidden shadow-2xl border border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100">
          <h3 className="text-sm sm:text-base font-bold text-slate-900 line-clamp-1">
            {title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Photo"
            className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center cursor-pointer text-slate-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="aspect-[16/10] w-full bg-slate-100">
          <ResilientImage
            src={photo.imageUrl}
            alt={title}
            fallbackTitle={title}
            className="w-full h-full object-cover"
          />
        </div>
        {desc && (
          <div className="px-5 py-4 text-sm text-slate-700 leading-relaxed">{desc}</div>
        )}
      </div>
    </div>
  );
}

interface InquiryModalProps {
  lang: Language;
  type: 'volunteer' | 'membership' | 'career' | 'contact' | null;
  onClose: () => void;
}

export function InquiryModal({ lang, type, onClose }: InquiryModalProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!type) return null;

  const titles: Record<NonNullable<typeof type>, { bn: string; en: string }> = {
    volunteer: { bn: 'স্বেচ্ছাসেবক হিসেবে যুক্ত হোন', en: 'Become a Volunteer' },
    membership: { bn: 'সদস্যপদের জন্য আবেদন', en: 'Apply for Membership' },
    career: { bn: 'ক্যারিয়ার ও ইন্টার্নশিপ সুযোগ', en: 'Career Opportunities' },
    contact: { bn: 'যোগাযোগ করুন', en: 'Contact MASTUN Foundation' },
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (name.trim().length < 2 || phone.trim().length < 6 || message.trim().length < 3) {
      setError(
        lang === 'bn'
          ? 'অনুগ্রহ করে নাম, ফোন নম্বর এবং বার্তা সঠিকভাবে পূরণ করুন।'
          : 'Please complete your name, phone number, and message.',
      );
      return;
    }
    setSubmitting(true);
    try {
      await submitInquiry({ type, name, phone, email, message });
      setDone(true);
    } catch {
      setError(
        lang === 'bn'
          ? 'বার্তা পাঠানো যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।'
          : 'Could not submit inquiry. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl border border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-[#0B70B8]">
            {lang === 'bn' ? titles[type].bn : titles[type].en}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {done ? (
          <div className="text-center py-6 space-y-3">
            <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
            <p className="text-base font-bold text-slate-900">
              {lang === 'bn'
                ? 'আপনার বার্তা সফলভাবে জমা হয়েছে!'
                : 'Your message has been submitted!'}
            </p>
            <p className="text-xs text-slate-600">
              {lang === 'bn'
                ? 'আমাদের টিম শীঘ্রই আপনার সাথে যোগাযোগ করবে।'
                : 'Our team will review your inquiry shortly.'}
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-2 px-5 py-2 bg-[#0B70B8] text-white text-sm font-semibold rounded-lg cursor-pointer"
            >
              {lang === 'bn' ? 'বন্ধ করুন' : 'Close'}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {lang === 'bn' ? 'পূর্ণ নাম*' : 'Full Name*'}
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={120}
                className="w-full h-10 px-3 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-[#0B70B8]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {lang === 'bn' ? 'মোবাইল নম্বর*' : 'Phone Number*'}
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                maxLength={25}
                className="w-full h-10 px-3 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-[#0B70B8]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {lang === 'bn' ? 'ইমেইল (ঐচ্ছিক)' : 'Email (Optional)'}
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                maxLength={120}
                className="w-full h-10 px-3 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-[#0B70B8]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {lang === 'bn' ? 'বিস্তারিত বার্তা*' : 'Message*'}
              </label>
              <textarea
                rows={3}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                maxLength={1500}
                className="w-full p-3 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-[#0B70B8]"
              />
            </div>
            {error && <p className="text-xs text-red-600">{error}</p>}
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 bg-[#F97316] hover:bg-[#EA580C] text-white text-sm font-bold rounded-lg transition-colors cursor-pointer"
            >
              {submitting
                ? lang === 'bn'
                  ? 'পাঠানো হচ্ছে...'
                  : 'Sending...'
                : lang === 'bn'
                ? 'আবেদন জমা দিন'
                : 'Submit'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

interface InfoModalProps {
  lang: Language;
  kind: 'about' | 'members' | 'privacy' | 'terms' | 'tax' | null;
  settings: SiteSettings;
  onClose: () => void;
}

export function InfoModal({ lang, kind, settings, onClose }: InfoModalProps) {
  if (!kind) return null;

  const contentMap = {
    about: {
      titleBn: 'মাস্তুন ফাউন্ডেশন সম্পর্কে',
      titleEn: 'About MASTUN Foundation',
      bodyBn: `${settings.orgDescriptionBn}\n\nঠিকানা: ${settings.addressBn}\nফোন: ${settings.phone}\nইমেইল: ${settings.email}\n\nআমাদের মূল লক্ষ্য হলো শিক্ষা সহায়তা, সাদাকা ও যাকাত তহবিল, এবং টেকসই সামাজিক কল্যাণ কর্মসূচির মাধ্যমে সুবিধাবঞ্চিত মানুষের পাশে দাঁড়ানো।`,
      bodyEn: `${settings.orgDescriptionEn}\n\nAddress: ${settings.addressEn}\nPhone: ${settings.phone}\nEmail: ${settings.email}\n\nOur mission centers on accessible education, community food security, shelter support, and transparent humanitarian care.`,
    },
    members: {
      titleBn: 'সদস্য ও স্বেচ্ছাসেবক নেটওয়ার্ক',
      titleEn: 'Members & Volunteer Network',
      bodyBn:
        'মাস্তুন ফাউন্ডেশনের স্বেচ্ছাসেবক ও আজীবন সদস্যবৃন্দ মানবিক সহায়তা কার্যক্রম পরিচালনায় গুরুত্বপূর্ণ ভূমিকা পালন করেন। সদস্যপদ বা স্বেচ্ছাসেবী কার্যক্রমে যুক্ত হতে ফুটারের "যুক্ত হোন" অংশ থেকে আবেদন করুন।',
      bodyEn:
        'Members and volunteers help coordinate community programs and outreach initiatives across Bangladesh. Use the Join Us section in the footer to submit a membership or volunteer inquiry.',
    },
    privacy: {
      titleBn: 'প্রাইভেসি পলিসি',
      titleEn: 'Privacy Policy',
      bodyBn:
        'অনুদান প্রদানের সময় প্রদত্ত দাতার নাম, মোবাইল নম্বর এবং ট্রানজেকশন আইডি শুধুমাত্র পেমেন্ট যাচাই ও রসিদ সংরক্ষণের উদ্দেশ্যে সুরক্ষিত ডাটাবেসে সংরক্ষণ করা হয়। সাধারণ দর্শনার্থীদের কাছে কোনো দাতার ব্যক্তিগত তথ্য প্রকাশ করা হয় না।',
      bodyEn:
        'Donor names, phone numbers, and transaction IDs are stored securely for manual payment verification only and are never exposed publicly to other visitors.',
    },
    terms: {
      titleBn: 'শর্তাবলী',
      titleEn: 'Terms & Conditions',
      bodyBn:
        'সকল অনুদান আবেদন প্রাথমিকভাবে PENDING অবস্থায় সংরক্ষিত হয়। অনুমোদিত অ্যাডমিন কর্তৃক Transaction ID ম্যানুয়ালি যাচাই করার পরই অনুদান চূড়ান্তভাবে অনুমোদিত হয়। এই ওয়েবসাইট কখনোই আপনার বিকাশ পিন বা ওটিপি চায় না।',
      bodyEn:
        'All submitted donations remain PENDING until manually verified by an authorized administrator. Never enter your bKash PIN or OTP on this website.',
    },
    tax: {
      titleBn: 'অনুদান যাচাই ও স্বচ্ছতা নীতি',
      titleEn: 'Donation Verification & Transparency',
      bodyBn:
        'প্রেরিত প্রতিটি অনুদানের Transaction ID অ্যাডমিন প্যানেলে ম্যানুয়ালি মিলিয়ে দেখা হয়। ভুয়া বা অযাচাইকৃত কোনো লেনদেন স্বয়ংক্রিয়ভাবে অনুমোদিত হয় না। যাচাই সম্পন্ন হলে অনুদানটি APPROVED হিসেবে তালিকাভুক্ত হয়।',
      bodyEn:
        'Every submitted Transaction ID is manually cross-checked by an authorized administrator before approval. No payment is automatically marked successful upon form submission.',
    },
  }[kind];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl max-w-lg w-full p-6 shadow-xl border border-slate-200 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="text-lg font-bold text-[#0B70B8]">
            {lang === 'bn' ? contentMap.titleBn : contentMap.titleEn}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <p className="text-sm text-slate-700 whitespace-pre-line leading-relaxed">
          {lang === 'bn' ? contentMap.bodyBn : contentMap.bodyEn}
        </p>
        <div className="text-right pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 bg-[#0B70B8] text-white text-sm font-semibold rounded-lg cursor-pointer"
          >
            {lang === 'bn' ? 'ঠিক আছে' : 'Got it'}
          </button>
        </div>
      </div>
    </div>
  );
}
