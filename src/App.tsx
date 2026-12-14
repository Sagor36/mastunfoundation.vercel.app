import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  DEFAULT_ACTIVITY_PHOTOS,
  DEFAULT_CATEGORIES,
  DEFAULT_NEWS,
  DEFAULT_PROJECTS,
  DEFAULT_SITE_SETTINGS,
} from './data/defaultData.ts';
import { auth, testConnection } from './lib/firebase.ts';
import { fetchPublicData } from './lib/firestoreService.ts';
import type {
  ActivityPhoto,
  AppView,
  DonationCategory,
  DonationDraft,
  Language,
  NewsItem,
  Project,
  SiteSettings,
} from './types.ts';
import { ActivityGallerySection } from './components/ActivityGallerySection.tsx';
import { AdminDashboard } from './components/AdminDashboard.tsx';
import { DonationForm } from './components/DonationForm.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import { Footer } from './components/Footer.tsx';
import { Header } from './components/Header.tsx';
import { HeroBanner } from './components/HeroBanner.tsx';
import { MastulNewsSection } from './components/MastulNewsSection.tsx';
import {
  ActivityPhotoModal,
  ArticleModal,
  InfoModal,
  InquiryModal,
} from './components/Modals.tsx';
import { NewsSection } from './components/NewsSection.tsx';
import { PaymentPage } from './components/PaymentPage.tsx';
import { ProjectsSection } from './components/ProjectsSection.tsx';

export default function App() {
  const [lang, setLang] = useState<Language>('bn');
  const [view, setView] = useState<AppView>('home');

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [categories, setCategories] = useState<DonationCategory[]>(DEFAULT_CATEGORIES);
  const [projects, setProjects] = useState<Project[]>(DEFAULT_PROJECTS);
  const [news, setNews] = useState<NewsItem[]>(DEFAULT_NEWS);
  const [activityPhotos, setActivityPhotos] = useState<ActivityPhoto[]>(
    DEFAULT_ACTIVITY_PHOTOS,
  );

  const [selectedCategoryId, setSelectedCategoryId] = useState<string>(
    DEFAULT_CATEGORIES[0].id,
  );
  const [donationDraft, setDonationDraft] = useState<DonationDraft | null>(null);

  const [activeArticle, setActiveArticle] = useState<NewsItem | null>(null);
  const [activePhoto, setActivePhoto] = useState<ActivityPhoto | null>(null);
  const [inquiryType, setInquiryType] = useState<
    'volunteer' | 'membership' | 'career' | 'contact' | null
  >(null);
  const [infoModalKind, setInfoModalKind] = useState<
    'about' | 'members' | 'privacy' | 'terms' | 'tax' | null
  >(null);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    testConnection();
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const refreshPublicData = useCallback(async () => {
    try {
      const payload = await fetchPublicData();
      setSettings(payload.settings);
      setCategories(payload.categories);
      setProjects(payload.projects);
      setNews(payload.news);
      setActivityPhotos(payload.activityPhotos);
    } catch (err) {
      console.error('Using default data fallback due to fetch error:', err);
    }
  }, []);

  useEffect(() => {
    refreshPublicData();
  }, [refreshPublicData]);

  const scrollToSection = (sectionId: string) => {
    setTimeout(() => {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 60);
  };

  const handleNavigate = (targetView: AppView, sectionId?: string) => {
    if (sectionId === 'about-trigger') {
      setInfoModalKind('about');
      return;
    }
    if (sectionId === 'contact-trigger') {
      setInquiryType('contact');
      return;
    }

    setView(targetView);
    if (targetView === 'home' && sectionId) {
      scrollToSection(sectionId);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleDonateForProject = (categoryId: string) => {
    setSelectedCategoryId(categoryId);
    setView('home');
    scrollToSection('donation-form');
  };

  const stories = news.filter((item) => item.type === 'story');
  const mastunNews = news.filter((item) => item.type === 'mastul_news');

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-white text-slate-900">
        <Header
          lang={lang}
          onToggleLang={setLang}
          currentView={view}
          onNavigate={handleNavigate}
          isAdminSignedIn={Boolean(user)}
        />

        {view === 'home' && (
          <main className="flex-1">
            <HeroBanner
              lang={lang}
              onDonateClick={() => scrollToSection('donation-form')}
            />

            <DonationForm
              lang={lang}
              categories={categories}
              selectedCategoryId={selectedCategoryId}
              onSelectCategory={setSelectedCategoryId}
              initialDraft={donationDraft}
              onProceedToPayment={(draft) => {
                setDonationDraft(draft);
                setView('payment');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onOpenTaxInfo={() => setInfoModalKind('tax')}
            />

            <ProjectsSection
              lang={lang}
              projects={projects}
              onDonateProject={handleDonateForProject}
            />

            <NewsSection
              lang={lang}
              stories={stories}
              onSelectArticle={setActiveArticle}
            />

            <ActivityGallerySection
              lang={lang}
              photos={activityPhotos}
              onSelectPhoto={setActivePhoto}
              onDonateClick={() => scrollToSection('donation-form')}
            />

            <MastulNewsSection
              lang={lang}
              newsItems={mastunNews}
              onSelectArticle={setActiveArticle}
            />
          </main>
        )}

        {view === 'payment' && donationDraft && (
          <div className="flex-1 bg-slate-50/60">
            <PaymentPage
              lang={lang}
              draft={donationDraft}
              settings={settings}
              onBackToEdit={() => {
                setView('home');
                scrollToSection('donation-form');
              }}
              onFinishToHome={() => {
                setDonationDraft(null);
                setView('home');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          </div>
        )}

        {view === 'payment' && !donationDraft && (
          <main className="flex-1 max-w-xl mx-auto px-4 py-16 text-center space-y-4">
            <p className="text-base text-slate-700">
              {lang === 'bn'
                ? 'অনুদান ফর্ম পূরণ করে পেমেন্ট পেজে আসুন।'
                : 'Please fill out the donation form first.'}
            </p>
            <button
              type="button"
              onClick={() => handleNavigate('home', 'donation-form')}
              className="px-5 py-2.5 bg-[#0B70B8] text-white text-sm font-semibold rounded-lg cursor-pointer"
            >
              {lang === 'bn' ? 'অনুদান ফর্মে যান' : 'Go to Donation Form'}
            </button>
          </main>
        )}

        {view === 'admin' && (
          <div className="flex-1 bg-slate-50">
            <AdminDashboard
              lang={lang}
              user={user}
              authReady={authReady}
              settings={settings}
              categories={categories}
              projects={projects}
              news={news}
              activityPhotos={activityPhotos}
              onRefreshPublicData={refreshPublicData}
              onBackHome={() => handleNavigate('home')}
            />
          </div>
        )}

        <Footer
          lang={lang}
          settings={settings}
          onNavigateSection={(id) => handleNavigate('home', id)}
          onOpenInquiry={(type) => setInquiryType(type)}
          onOpenInfoModal={(kind) => setInfoModalKind(kind)}
        />

        <ArticleModal
          lang={lang}
          article={activeArticle}
          onClose={() => setActiveArticle(null)}
        />

        <ActivityPhotoModal
          lang={lang}
          photo={activePhoto}
          onClose={() => setActivePhoto(null)}
        />

        <InquiryModal
          lang={lang}
          type={inquiryType}
          onClose={() => setInquiryType(null)}
        />

        <InfoModal
          lang={lang}
          kind={infoModalKind}
          settings={settings}
          onClose={() => setInfoModalKind(null)}
        />
      </div>
    </ErrorBoundary>
  );
}
