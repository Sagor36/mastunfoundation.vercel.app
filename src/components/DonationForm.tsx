import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Info } from 'lucide-react';
import type { DonationCategory, DonationDraft, Language } from '../types.ts';

interface DonationFormProps {
  lang: Language;
  categories: DonationCategory[];
  selectedCategoryId: string;
  onSelectCategory: (id: string) => void;
  initialDraft?: DonationDraft | null;
  onProceedToPayment: (draft: DonationDraft) => void;
  onOpenTaxInfo: () => void;
}

const PRESET_AMOUNTS = [100, 200, 300, 500, 1000];

export function DonationForm({
  lang,
  categories,
  selectedCategoryId,
  onSelectCategory,
  initialDraft,
  onProceedToPayment,
  onOpenTaxInfo,
}: DonationFormProps) {
  const activeCategories = categories.filter((c) => c.active);

  const [categoryId, setCategoryId] = useState(
    initialDraft?.categoryId || selectedCategoryId || activeCategories[0]?.id || '',
  );
  const [donorName, setDonorName] = useState(initialDraft?.donorName || '');
  const [donorPhone, setDonorPhone] = useState(initialDraft?.donorPhone || '');
  const [presetAmount, setPresetAmount] = useState<number | null>(
    initialDraft?.amount && PRESET_AMOUNTS.includes(initialDraft.amount)
      ? initialDraft.amount
      : 100,
  );
  const [customAmount, setCustomAmount] = useState<string>(
    initialDraft?.amount && !PRESET_AMOUNTS.includes(initialDraft.amount)
      ? String(initialDraft.amount)
      : '',
  );
  const [error, setError] = useState<string | null>(null);

  // Sync external category selection (e.g., clicking Donate on a Project card)
  useEffect(() => {
    if (selectedCategoryId) {
      setCategoryId(selectedCategoryId);
    }
  }, [selectedCategoryId]);

  useEffect(() => {
    if (!categoryId && activeCategories.length > 0) {
      setCategoryId(activeCategories[0].id);
    }
  }, [activeCategories, categoryId]);

  const effectiveAmount =
    customAmount.trim() !== '' ? Number(customAmount) : presetAmount || 0;

  const handlePresetClick = (amt: number) => {
    setPresetAmount(amt);
    setCustomAmount('');
    setError(null);
  };

  const handleCustomChange = (val: string) => {
    const cleaned = val.replace(/[^0-9]/g, '');
    setCustomAmount(cleaned);
    if (cleaned !== '') {
      setPresetAmount(null);
    }
    setError(null);
  };

  const validatePhone = (raw: string): boolean => {
    const digits = raw.replace(/[\s\-+]/g, '');
    // Accepts Bangladeshi numbers: 01XXXXXXXXX (11 digits) or 8801XXXXXXXXX (13 digits)
    return /^(8801|01)[3-9]\d{8}$/.test(digits);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const chosenCat = activeCategories.find((c) => c.id === categoryId);
    if (!chosenCat) {
      setError(
        lang === 'bn'
          ? 'অনুগ্রহ করে একটি অনুদান তহবিল নির্বাচন করুন।'
          : 'Please select a donation category.',
      );
      return;
    }

    if (donorName.trim().length < 2) {
      setError(
        lang === 'bn'
          ? 'অনুগ্রহ করে আপনার পূর্ণ নাম লিখুন (কমপক্ষে ২ অক্ষর)।'
          : 'Please enter your full name (at least 2 characters).',
      );
      return;
    }

    if (!validatePhone(donorPhone)) {
      setError(
        lang === 'bn'
          ? 'সঠিক বাংলাদেশি মোবাইল নম্বর দিন (যেমন: 017XXXXXXXX)।'
          : 'Please enter a valid Bangladeshi mobile number (e.g., 017XXXXXXXX).',
      );
      return;
    }

    if (!Number.isFinite(effectiveAmount) || effectiveAmount < 10) {
      setError(
        lang === 'bn'
          ? 'ন্যূনতম অনুদানের পরিমাণ ১০ টাকা হতে হবে।'
          : 'Minimum donation amount is ৳10.',
      );
      return;
    }

    if (effectiveAmount > 10000000) {
      setError(
        lang === 'bn'
          ? 'অনুদানের পরিমাণ সীমার মধ্যে লিখুন।'
          : 'Please enter a valid donation amount.',
      );
      return;
    }

    onProceedToPayment({
      categoryId: chosenCat.id,
      categoryName: lang === 'bn' ? chosenCat.nameBn : chosenCat.nameEn,
      donorName: donorName.trim(),
      donorPhone: donorPhone.trim(),
      amount: Math.round(effectiveAmount),
    });
  };

  return (
    <section id="donation-form" className="max-w-[1160px] mx-auto px-4 mt-4">
      <div className="bg-[#EBF5FF] border border-sky-200/80 rounded-lg px-5 sm:px-10 py-7 shadow-xs">
        <h2 className="text-xl sm:text-2xl font-bold text-[#0B70B8] text-center mb-6">
          {lang === 'bn'
            ? 'মাস্তুন ফাউন্ডেশনকে অনুদান দিন'
            : 'Donate to MASTUN Foundation'}
        </h2>

        <form onSubmit={handleSubmit} noValidate className="max-w-4xl mx-auto space-y-5">
          {/* Row 1: Category, Name, Mobile */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="don-category"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                {lang === 'bn' ? 'তহবিল*' : 'Category*'}
              </label>
              <select
                id="don-category"
                value={categoryId}
                onChange={(e) => {
                  setCategoryId(e.target.value);
                  onSelectCategory(e.target.value);
                  setError(null);
                }}
                className="w-full h-11 px-3 bg-white border border-slate-300 rounded text-sm text-slate-800 focus:outline-none focus:border-[#0B70B8] focus:ring-2 focus:ring-[#0B70B8]/20"
              >
                <option value="">
                  {lang === 'bn' ? 'নির্বাচন করুন' : 'Select fund'}
                </option>
                {activeCategories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {lang === 'bn' ? cat.nameBn : cat.nameEn}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="don-name"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                {lang === 'bn' ? 'নাম*' : 'Donor Name*'}
              </label>
              <input
                id="don-name"
                type="text"
                value={donorName}
                onChange={(e) => {
                  setDonorName(e.target.value);
                  setError(null);
                }}
                maxLength={120}
                placeholder={
                  lang === 'bn' ? 'আপনার নাম লিখুন' : 'Enter your name'
                }
                className="w-full h-11 px-3 bg-white border border-slate-300 rounded text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#0B70B8] focus:ring-2 focus:ring-[#0B70B8]/20"
              />
            </div>

            <div>
              <label
                htmlFor="don-phone"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                {lang === 'bn' ? 'মোবাইল*' : 'Mobile Number*'}
              </label>
              <input
                id="don-phone"
                type="tel"
                value={donorPhone}
                onChange={(e) => {
                  setDonorPhone(e.target.value);
                  setError(null);
                }}
                maxLength={20}
                placeholder={
                  lang === 'bn' ? '017XXXXXXXX' : '017XXXXXXXX'
                }
                className="w-full h-11 px-3 bg-white border border-slate-300 rounded text-sm text-slate-800 placeholder:text-slate-400 tabular-nums focus:outline-none focus:border-[#0B70B8] focus:ring-2 focus:ring-[#0B70B8]/20"
              />
            </div>
          </div>

          {/* Row 2: Preset Amounts, Custom Amount, Submit Button */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            {PRESET_AMOUNTS.map((amt) => {
              const isSelected = presetAmount === amt && customAmount.trim() === '';
              return (
                <button
                  key={amt}
                  type="button"
                  onClick={() => handlePresetClick(amt)}
                  className={`h-10 px-4 rounded text-sm font-bold tabular-nums transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#0B70B8] text-white shadow-xs'
                      : 'bg-[#A6DCF5] hover:bg-[#7DD3FC] text-[#074B80]'
                  }`}
                >
                  ৳ {amt}
                </button>
              );
            })}

            <div className="flex items-center gap-2">
              <label
                htmlFor="don-custom-amount"
                className="text-sm font-medium text-slate-700 whitespace-nowrap"
              >
                {lang === 'bn' ? 'অন্য' : 'Custom'}
              </label>
              <input
                id="don-custom-amount"
                type="text"
                inputMode="numeric"
                value={customAmount}
                onChange={(e) => handleCustomChange(e.target.value)}
                placeholder={lang === 'bn' ? 'পরিমাণ' : 'Amount'}
                className={`w-28 h-10 px-3 bg-white border rounded text-sm font-semibold tabular-nums text-slate-800 focus:outline-none focus:border-[#0B70B8] ${
                  customAmount.trim() !== ''
                    ? 'border-[#0B70B8] ring-2 ring-[#0B70B8]/20'
                    : 'border-slate-300'
                }`}
              />
            </div>

            <button
              type="submit"
              className="h-10 px-6 bg-[#F97316] hover:bg-[#EA580C] text-white text-sm font-bold rounded shadow-xs transition-colors whitespace-nowrap cursor-pointer"
            >
              {lang === 'bn' ? 'দান করুন' : 'DONATE NOW'}
            </button>
          </div>

          {/* Live Selected Amount Display */}
          <div className="flex items-center justify-center gap-2 text-sm text-slate-700">
            <CheckCircle2 className="w-4 h-4 text-[#0B70B8] shrink-0" />
            <span>
              {lang === 'bn' ? 'নির্বাচিত অনুদানের পরিমাণ:' : 'Selected Amount:'}{' '}
              <strong className="text-[#0B70B8] tabular-nums">
                ৳{effectiveAmount > 0 ? effectiveAmount.toLocaleString('en-US') : '0'}
              </strong>
            </span>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-center justify-center gap-2 text-sm text-red-700 bg-red-50 border border-red-200 rounded-md px-4 py-2.5"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Tax/Policy Note matching screenshot */}
          <p className="text-center text-xs text-slate-600 flex items-center justify-center gap-1.5 flex-wrap">
            <Info className="w-3.5 h-3.5 text-[#0B70B8] shrink-0" />
            <span>
              {lang === 'bn'
                ? 'সকল অনুদান নিরাপদ ম্যানুয়াল যাচাইয়ের মাধ্যমে সংরক্ষিত হয়।'
                : 'All donations are recorded safely pending manual verification.'}
            </span>
            <button
              type="button"
              onClick={onOpenTaxInfo}
              className="text-[#0B70B8] font-semibold underline underline-offset-2 hover:text-[#074B80] cursor-pointer"
            >
              {lang === 'bn' ? 'বিস্তারিত জানতে ক্লিক করুন।' : 'Click for details.'}
            </button>
          </p>
        </form>
      </div>
    </section>
  );
}
