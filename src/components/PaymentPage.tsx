import { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Clock,
  Copy,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { submitDonationWithLock } from '../lib/firestoreService.ts';
import type { DonationDraft, Language, SiteSettings } from '../types.ts';

interface PaymentPageProps {
  lang: Language;
  draft: DonationDraft;
  settings: SiteSettings;
  onBackToEdit: () => void;
  onFinishToHome: () => void;
}

export function PaymentPage({
  lang,
  draft,
  settings,
  onBackToEdit,
  onFinishToHome,
}: PaymentPageProps) {
  const [copied, setCopied] = useState(false);
  const [transactionId, setTransactionId] = useState('');
  const [senderPhone, setSenderPhone] = useState(draft.donorPhone);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedRecord, setSubmittedRecord] = useState<{
    donationId: string;
    transactionId: string;
  } | null>(null);

  const isPlaceholderNumber = settings.bkashNumber.includes('01700-000000');

  const handleCopyNumber = async () => {
    try {
      await navigator.clipboard.writeText(settings.bkashNumber.replace(/[^0-9+]/g, '') || settings.bkashNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanedTrx = transactionId.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
    if (cleanedTrx.length < 4 || cleanedTrx.length > 40) {
      setError(
        lang === 'bn'
          ? 'সঠিক বিকাশ Transaction ID (TrxID) লিখুন (কমপক্ষে ৪টি অক্ষর/সংখ্যা, কোনো স্পেস নয়)।'
          : 'Please enter a valid bKash Transaction ID (4–40 alphanumeric characters).',
      );
      return;
    }

    setSubmitting(true);
    try {
      const result = await submitDonationWithLock({
        draft,
        transactionId: cleanedTrx,
        senderPhone: senderPhone.trim(),
        paymentNumberUsed: settings.bkashNumber,
      });
      setSubmittedRecord(result);
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg === 'DUPLICATE_OR_REJECTED_TRX') {
        setError(
          lang === 'bn'
            ? 'এই Transaction ID টি ইতোমধ্যে জমা দেওয়া হয়েছে অথবা গ্রহণযোগ্য নয়। অনুগ্রহ করে সঠিক TrxID যাচাই করুন।'
            : 'This Transaction ID has already been submitted or could not be accepted. Please verify your TrxID.',
        );
      } else {
        setError(
          lang === 'bn'
            ? 'পেমেন্ট তথ্য জমা দিতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।'
            : 'Failed to submit payment details. Please try again.',
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedRecord) {
    return (
      <main className="max-w-2xl mx-auto px-4 py-12">
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 shadow-sm text-center space-y-5">
          <div className="w-14 h-14 rounded-full bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center mx-auto">
            <Clock className="w-7 h-7" />
          </div>

          <div className="space-y-2">
            <div className="text-xs font-bold tracking-wider uppercase text-amber-700">
              {lang === 'bn'
                ? 'অবস্থা: যাচাইয়ের জন্য অপেক্ষমাণ (PENDING)'
                : 'STATUS: PENDING ADMIN VERIFICATION'}
            </div>
            <h1 className="text-2xl font-bold text-slate-900">
              {lang === 'bn'
                ? 'আপনার অনুদান আবেদনটি গৃহীত হয়েছে'
                : 'Your Donation Submission Is Recorded'}
            </h1>
            <p className="text-sm text-slate-600 max-w-lg mx-auto leading-relaxed">
              {lang === 'bn'
                ? 'আপনার জমাকৃত Transaction ID টি বর্তমানে PENDING অবস্থায় সংরক্ষিত আছে। ফাউন্ডেশনের অ্যাডমিন ম্যানুয়ালি পেমেন্ট যাচাই করার পর অনুদানটি অনুমোদিত হবে।'
                : 'Your transaction details have been saved as PENDING. Our foundation team will manually verify your Transaction ID before marking the donation approved.'}
            </p>
          </div>

          <div className="bg-sky-50/70 border border-sky-200 rounded-lg p-4 text-left space-y-2 text-sm">
            <div className="flex justify-between gap-4">
              <span className="text-slate-600">
                {lang === 'bn' ? 'দাতার নাম:' : 'Donor Name:'}
              </span>
              <span className="font-semibold text-slate-900">{draft.donorName}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-slate-600">
                {lang === 'bn' ? 'তহবিল:' : 'Category:'}
              </span>
              <span className="font-semibold text-slate-900">{draft.categoryName}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-slate-600">
                {lang === 'bn' ? 'পরিমাণ:' : 'Amount:'}
              </span>
              <span className="font-bold text-[#0B70B8] tabular-nums">
                ৳{draft.amount.toLocaleString('en-US')}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-slate-600">Transaction ID:</span>
              <span className="font-mono font-bold text-slate-900">
                {submittedRecord.transactionId}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-slate-600">
                {lang === 'bn' ? 'রেফারেন্স নং:' : 'Reference ID:'}
              </span>
              <span className="font-mono text-xs text-slate-700">
                {submittedRecord.donationId}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onFinishToHome}
            className="inline-flex items-center justify-center px-6 py-2.5 bg-[#0B70B8] hover:bg-[#095a94] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
          >
            {lang === 'bn' ? 'হোম পেজে ফিরে যান' : 'Return to Home'}
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-3xl mx-auto px-4 py-8 sm:py-12">
      <button
        type="button"
        onClick={onBackToEdit}
        className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B70B8] hover:text-[#074B80] mb-5 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>
          {lang === 'bn'
            ? 'দাতার তথ্য পরিবর্তন করুন'
            : 'Back to Edit Donor Details'}
        </span>
      </button>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        {/* Top Banner */}
        <div className="bg-[#0B70B8] text-white px-6 py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <p className="text-xs text-sky-200 font-medium">
              {lang === 'bn'
                ? 'অনুদান পেমেন্ট নির্দেশনা'
                : 'Donation Payment Instructions'}
            </p>
            <h1 className="text-xl sm:text-2xl font-bold mt-0.5">
              {lang === 'bn' ? 'বিকাশ (bKash) পেমেন্ট সম্পন্ন করুন' : 'Complete bKash Payment'}
            </h1>
          </div>
          <div className="bg-white/15 rounded-lg px-4 py-2 text-right">
            <div className="text-[11px] text-sky-100">
              {lang === 'bn' ? 'মোট অনুদান' : 'Exact Amount'}
            </div>
            <div className="text-2xl font-extrabold tabular-nums">
              ৳{draft.amount.toLocaleString('en-US')}
            </div>
          </div>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          {/* Donor Summary */}
          <div className="bg-sky-50/70 border border-sky-200/80 rounded-lg p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
            <div>
              <div className="text-xs text-slate-500">
                {lang === 'bn' ? 'দাতার নাম' : 'Donor Name'}
              </div>
              <div className="font-semibold text-slate-900">{draft.donorName}</div>
            </div>
            <div>
              <div className="text-xs text-slate-500">
                {lang === 'bn' ? 'মোবাইল নম্বর' : 'Mobile Number'}
              </div>
              <div className="font-semibold text-slate-900 tabular-nums">
                {draft.donorPhone}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">
                {lang === 'bn' ? 'নির্বাচিত তহবিল' : 'Selected Fund'}
              </div>
              <div className="font-semibold text-[#0B70B8]">{draft.categoryName}</div>
            </div>
          </div>

          {/* Configured bKash Number Box */}
          <div className="bg-[#FDF2F8] border border-pink-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-lg bg-[#E2136E] text-white flex items-center justify-center shrink-0">
                <Smartphone className="w-6 h-6" />
              </div>
              <div>
                <div className="text-xs font-semibold text-[#9D174D]">
                  bKash ({settings.bkashAccountType})
                  {isPlaceholderNumber && (
                    <span className="ml-2 text-amber-700">
                      · {lang === 'bn' ? 'ডেমো নম্বর (অ্যাডমিন থেকে পরিবর্তনযোগ্য)' : 'Demo Placeholder'}
                    </span>
                  )}
                </div>
                <div className="text-2xl font-extrabold text-slate-900 tracking-wide tabular-nums mt-0.5">
                  {settings.bkashNumber}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCopyNumber}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#E2136E] hover:bg-[#be115c] text-white text-sm font-semibold rounded-lg transition-colors shrink-0 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>{lang === 'bn' ? 'কপি হয়েছে!' : 'Copied!'}</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>{lang === 'bn' ? 'নম্বর কপি করুন' : 'Copy Number'}</span>
                </>
              )}
            </button>
          </div>

          {/* Instructions */}
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-5 space-y-3">
            <h2 className="text-sm font-bold text-slate-900">
              {lang === 'bn'
                ? 'পেমেন্ট করার ধাপসমূহ:'
                : 'How to Complete Your Payment:'}
            </h2>
            <p className="text-sm text-slate-700 whitespace-pre-line leading-relaxed">
              {lang === 'bn'
                ? settings.bkashInstructionsBn
                : settings.bkashInstructionsEn}
            </p>
            <div className="flex items-start gap-2 pt-2 border-t border-slate-200 text-xs text-slate-700">
              <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
              <span>
                {lang === 'bn'
                  ? 'সতর্কতা: এই ওয়েবসাইটে কখনোই আপনার বিকাশ পিন (PIN), ওটিপি (OTP) বা পাসওয়ার্ড দিবেন না। শুধুমাত্র পেমেন্ট সম্পন্ন হওয়ার পর প্রাপ্ত Transaction ID (TrxID) জমা দিন।'
                  : 'Security Reminder: Never share or enter your bKash PIN, OTP, or password on any website. Only submit your Transaction ID (TrxID) after completing the payment in your bKash app.'}
              </span>
            </div>
          </div>

          {/* Transaction ID Form */}
          <form onSubmit={handleSubmit} className="space-y-4 pt-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="trx-id-input"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  {lang === 'bn'
                    ? 'বিকাশ Transaction ID (TrxID)*'
                    : 'bKash Transaction ID (TrxID)*'}
                </label>
                <input
                  id="trx-id-input"
                  type="text"
                  required
                  maxLength={40}
                  value={transactionId}
                  onChange={(e) => {
                    setTransactionId(e.target.value.toUpperCase());
                    setError(null);
                  }}
                  placeholder={lang === 'bn' ? 'যেমন: 8N7A6B5C4D' : 'e.g. 8N7A6B5C4D'}
                  className="w-full h-11 px-3.5 bg-white border border-slate-300 rounded-lg text-sm font-mono uppercase text-slate-900 focus:outline-none focus:border-[#0B70B8] focus:ring-2 focus:ring-[#0B70B8]/20"
                />
              </div>

              <div>
                <label
                  htmlFor="sender-phone-input"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  {lang === 'bn'
                    ? 'যে নম্বর থেকে টাকা পাঠিয়েছেন (ঐচ্ছিক)'
                    : 'Sender bKash Number (Optional)'}
                </label>
                <input
                  id="sender-phone-input"
                  type="tel"
                  maxLength={20}
                  value={senderPhone}
                  onChange={(e) => setSenderPhone(e.target.value)}
                  placeholder="017XXXXXXXX"
                  className="w-full h-11 px-3.5 bg-white border border-slate-300 rounded-lg text-sm tabular-nums text-slate-900 focus:outline-none focus:border-[#0B70B8] focus:ring-2 focus:ring-[#0B70B8]/20"
                />
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-4 py-3"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
              <p className="text-xs text-slate-500">
                {lang === 'bn'
                  ? 'জমা দেওয়ার পর অ্যাডমিন যাচাই করে অনুমোদন করবেন।'
                  : 'Status will remain PENDING until verified by an admin.'}
              </p>
              <button
                type="submit"
                disabled={submitting}
                className="h-11 px-7 bg-[#F97316] hover:bg-[#EA580C] disabled:opacity-60 text-white text-sm font-bold rounded-lg shadow-xs transition-colors cursor-pointer whitespace-nowrap"
              >
                {submitting
                  ? lang === 'bn'
                    ? 'জমা দেওয়া হচ্ছে...'
                    : 'Submitting...'
                  : lang === 'bn'
                  ? 'পেমেন্ট জমা দিন'
                  : 'Submit Payment'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}
