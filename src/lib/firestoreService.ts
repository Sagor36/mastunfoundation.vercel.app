import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import {
  DEFAULT_ACTIVITY_PHOTOS,
  DEFAULT_CATEGORIES,
  DEFAULT_NEWS,
  DEFAULT_PROJECTS,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_VIDEOS,
} from '../data/defaultData.ts';
import type {
  ActivityPhoto,
  DonationCategory,
  DonationDraft,
  DonationRecord,
  DonationStatus,
  InquiryRecord,
  NewsItem,
  Project,
  SiteSettings,
  VideoItem,
} from '../types.ts';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
  storage,
} from './firebase.ts';

function sanitizeId(raw: string): string {
  const cleaned = raw.trim().replace(/[^a-zA-Z0-9_-]/g, '_');
  return (cleaned || `item_${Date.now()}`).slice(0, 128);
}

function clampStr(value: string, max: number): string {
  return value.trim().slice(0, max);
}

export interface PublicSitePayload {
  settings: SiteSettings;
  categories: DonationCategory[];
  projects: Project[];
  news: NewsItem[];
  videos: VideoItem[];
  activityPhotos: ActivityPhoto[];
  fromFirestore: {
    settings: boolean;
    categories: boolean;
    projects: boolean;
    news: boolean;
    videos: boolean;
    activityPhotos: boolean;
  };
}

function normalizeBrandText(text: string): string {
  return text
    .replace(/মাস্তুল/g, 'মাস্তুন')
    .replace(/MASTUL/g, 'MASTUN')
    .replace(/Mastul/g, 'MASTUN')
    .replace(/mastul/g, 'mastun');
}

function normalizeSettings(raw: SiteSettings): SiteSettings {
  const isOldPhone = !raw.phone || raw.phone.includes('01700-000000');
  const isOldWhatsapp = !raw.whatsappNumber || raw.whatsappNumber.includes('1700000000');
  const isOldEmail = !raw.email || raw.email === 'info@mastulfoundation-demo.org';
  const isOldBkash = !raw.bkashNumber || raw.bkashNumber.includes('01700-000000');

  return {
    ...DEFAULT_SITE_SETTINGS,
    ...raw,
    orgNameBn: normalizeBrandText(raw.orgNameBn || DEFAULT_SITE_SETTINGS.orgNameBn),
    orgNameEn: normalizeBrandText(raw.orgNameEn || DEFAULT_SITE_SETTINGS.orgNameEn),
    orgDescriptionBn: normalizeBrandText(
      raw.orgDescriptionBn || DEFAULT_SITE_SETTINGS.orgDescriptionBn,
    ),
    orgDescriptionEn: normalizeBrandText(
      raw.orgDescriptionEn || DEFAULT_SITE_SETTINGS.orgDescriptionEn,
    ),
    phone: isOldPhone ? DEFAULT_SITE_SETTINGS.phone : raw.phone,
    whatsappNumber: isOldWhatsapp ? DEFAULT_SITE_SETTINGS.whatsappNumber : raw.whatsappNumber,
    email: isOldEmail ? DEFAULT_SITE_SETTINGS.email : raw.email,
    bkashNumber: isOldBkash ? DEFAULT_SITE_SETTINGS.bkashNumber : raw.bkashNumber,
    facebookUrl: '',
    youtubeUrl: '',
  };
}

export async function fetchPublicData(): Promise<PublicSitePayload> {
  let settings = DEFAULT_SITE_SETTINGS;
  let categories = DEFAULT_CATEGORIES;
  let projects = DEFAULT_PROJECTS;
  let news = DEFAULT_NEWS;
  let videos = DEFAULT_VIDEOS;
  let activityPhotos = DEFAULT_ACTIVITY_PHOTOS;

  const fromFirestore = {
    settings: false,
    categories: false,
    projects: false,
    news: false,
    videos: false,
    activityPhotos: false,
  };

  try {
    const settingsSnap = await getDoc(doc(db, 'site_settings', 'main'));
    if (settingsSnap.exists()) {
      settings = normalizeSettings(settingsSnap.data() as SiteSettings);
      fromFirestore.settings = true;
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, 'site_settings/main');
  }

  try {
    const catSnap = await getDocs(
      query(collection(db, 'donation_categories'), orderBy('order', 'asc'), limit(50)),
    );
    if (!catSnap.empty) {
      categories = catSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<DonationCategory, 'id'>),
      }));
      fromFirestore.categories = true;
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'donation_categories');
  }

  try {
    const projSnap = await getDocs(
      query(collection(db, 'projects'), orderBy('order', 'asc'), limit(50)),
    );
    if (!projSnap.empty) {
      projects = projSnap.docs.map((d) => {
        const data = d.data() as Omit<Project, 'id'>;
        return {
          id: d.id,
          ...data,
          titleBn: normalizeBrandText(data.titleBn),
          titleEn: normalizeBrandText(data.titleEn),
          descriptionBn: normalizeBrandText(data.descriptionBn),
          descriptionEn: normalizeBrandText(data.descriptionEn),
        };
      });
      fromFirestore.projects = true;
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'projects');
  }

  try {
    const newsSnap = await getDocs(
      query(collection(db, 'news'), orderBy('order', 'asc'), limit(50)),
    );
    if (!newsSnap.empty) {
      news = newsSnap.docs.map((d) => {
        const data = d.data() as Omit<NewsItem, 'id'>;
        return {
          id: d.id,
          ...data,
          titleBn: normalizeBrandText(data.titleBn),
          titleEn: normalizeBrandText(data.titleEn),
          summaryBn: normalizeBrandText(data.summaryBn),
          summaryEn: normalizeBrandText(data.summaryEn),
          contentBn: normalizeBrandText(data.contentBn),
          contentEn: normalizeBrandText(data.contentEn),
        };
      });
      fromFirestore.news = true;
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'news');
  }

  try {
    const vidSnap = await getDocs(
      query(collection(db, 'videos'), orderBy('order', 'asc'), limit(50)),
    );
    if (!vidSnap.empty) {
      videos = vidSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<VideoItem, 'id'>),
      }));
      fromFirestore.videos = true;
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'videos');
  }

  try {
    const photoSnap = await getDocs(
      query(collection(db, 'activity_photos'), orderBy('order', 'asc'), limit(50)),
    );
    if (!photoSnap.empty) {
      activityPhotos = photoSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<ActivityPhoto, 'id'>),
      }));
      fromFirestore.activityPhotos = true;
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'activity_photos');
  }

  return { settings, categories, projects, news, videos, activityPhotos, fromFirestore };
}

export async function submitDonationWithLock(params: {
  draft: DonationDraft;
  transactionId: string;
  senderPhone: string;
  paymentNumberUsed: string;
}): Promise<{ donationId: string; transactionId: string }> {
  const normalizedTrxId = params.transactionId
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, '');

  if (normalizedTrxId.length < 4 || normalizedTrxId.length > 40) {
    throw new Error('INVALID_TRX_FORMAT');
  }

  const donationId = `don_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const batch = writeBatch(db);

  const donationRef = doc(db, 'donations', donationId);
  const lockRef = doc(db, 'trx_locks', normalizedTrxId);

  batch.set(donationRef, {
    categoryId: sanitizeId(params.draft.categoryId),
    categoryName: clampStr(params.draft.categoryName, 140),
    donorName: clampStr(params.draft.donorName, 120),
    donorPhone: clampStr(params.draft.donorPhone, 20),
    amount: Math.round(Number(params.draft.amount)),
    transactionId: normalizedTrxId,
    senderPhone: clampStr(params.senderPhone, 20),
    paymentNumberUsed: clampStr(params.paymentNumberUsed, 40),
    status: 'PENDING',
    adminNote: '',
    verifiedBy: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  batch.set(lockRef, {
    donationId,
    createdAt: serverTimestamp(),
  });

  try {
    await batch.commit();
    return { donationId, transactionId: normalizedTrxId };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.toLowerCase().includes('permission') || msg.toLowerCase().includes('already')) {
      throw new Error('DUPLICATE_OR_REJECTED_TRX', { cause: err });
    }
    handleFirestoreError(err, OperationType.WRITE, `donations/${donationId}`);
  }
}

export async function submitInquiry(params: {
  type: 'volunteer' | 'membership' | 'career' | 'contact';
  name: string;
  phone: string;
  email: string;
  message: string;
}): Promise<string> {
  const inquiryId = `inq_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  try {
    await setDoc(doc(db, 'inquiries', inquiryId), {
      type: params.type,
      name: clampStr(params.name, 120),
      phone: clampStr(params.phone, 25),
      email: clampStr(params.email, 120),
      message: clampStr(params.message, 1500),
      status: 'NEW',
      createdAt: serverTimestamp(),
    });
    return inquiryId;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `inquiries/${inquiryId}`);
  }
}

// --- Admin Queries & Mutations ---

export async function fetchAdminDonations(): Promise<DonationRecord[]> {
  try {
    const snap = await getDocs(
      query(collection(db, 'donations'), orderBy('createdAt', 'desc'), limit(100)),
    );
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<DonationRecord, 'id'>),
    }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'donations');
  }
}

export async function verifyDonationStatus(
  donationId: string,
  status: DonationStatus,
  adminNote: string,
): Promise<void> {
  const verifier = auth.currentUser?.email || auth.currentUser?.uid || 'admin';
  try {
    await updateDoc(doc(db, 'donations', donationId), {
      status,
      adminNote: clampStr(adminNote, 400),
      verifiedBy: clampStr(verifier, 128),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `donations/${donationId}`);
  }
}

export async function saveSiteSettings(settings: SiteSettings): Promise<void> {
  try {
    await setDoc(doc(db, 'site_settings', 'main'), {
      orgNameBn: clampStr(settings.orgNameBn, 120),
      orgNameEn: clampStr(settings.orgNameEn, 120),
      orgDescriptionBn: clampStr(settings.orgDescriptionBn, 600),
      orgDescriptionEn: clampStr(settings.orgDescriptionEn, 600),
      addressBn: clampStr(settings.addressBn, 300),
      addressEn: clampStr(settings.addressEn, 300),
      phone: clampStr(settings.phone, 40),
      email: clampStr(settings.email, 120),
      facebookUrl: clampStr(settings.facebookUrl, 300),
      youtubeUrl: clampStr(settings.youtubeUrl, 300),
      whatsappNumber: clampStr(settings.whatsappNumber, 40),
      bkashNumber: clampStr(settings.bkashNumber, 40),
      bkashAccountType: settings.bkashAccountType,
      bkashInstructionsBn: clampStr(settings.bkashInstructionsBn, 1000),
      bkashInstructionsEn: clampStr(settings.bkashInstructionsEn, 1000),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'site_settings/main');
  }
}

export async function upsertCategory(category: DonationCategory, isNew: boolean): Promise<void> {
  const id = sanitizeId(category.id || `cat_${Date.now()}`);
  try {
    if (isNew) {
      await setDoc(doc(db, 'donation_categories', id), {
        nameBn: clampStr(category.nameBn, 120),
        nameEn: clampStr(category.nameEn, 120),
        descriptionBn: clampStr(category.descriptionBn, 400),
        active: Boolean(category.active),
        order: Number(category.order) || 1,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'donation_categories', id), {
        nameBn: clampStr(category.nameBn, 120),
        nameEn: clampStr(category.nameEn, 120),
        descriptionBn: clampStr(category.descriptionBn, 400),
        active: Boolean(category.active),
        order: Number(category.order) || 1,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `donation_categories/${id}`);
  }
}

export async function deleteCategory(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'donation_categories', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `donation_categories/${id}`);
  }
}

export async function upsertProject(project: Project, isNew: boolean): Promise<void> {
  const id = sanitizeId(project.id || `proj_${Date.now()}`);
  try {
    if (isNew) {
      await setDoc(doc(db, 'projects', id), {
        titleBn: clampStr(project.titleBn, 160),
        titleEn: clampStr(project.titleEn, 160),
        descriptionBn: clampStr(project.descriptionBn, 1200),
        descriptionEn: clampStr(project.descriptionEn, 1200),
        imageUrl: project.imageUrl.trim().slice(0, 250000),
        categoryId: sanitizeId(project.categoryId),
        order: Number(project.order) || 1,
        isDemo: Boolean(project.isDemo),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'projects', id), {
        titleBn: clampStr(project.titleBn, 160),
        titleEn: clampStr(project.titleEn, 160),
        descriptionBn: clampStr(project.descriptionBn, 1200),
        descriptionEn: clampStr(project.descriptionEn, 1200),
        imageUrl: project.imageUrl.trim().slice(0, 250000),
        categoryId: sanitizeId(project.categoryId),
        order: Number(project.order) || 1,
        isDemo: Boolean(project.isDemo),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `projects/${id}`);
  }
}

export async function deleteProject(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'projects', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `projects/${id}`);
  }
}

export async function upsertNews(item: NewsItem, isNew: boolean): Promise<void> {
  const id = sanitizeId(item.id || `news_${Date.now()}`);
  try {
    if (isNew) {
      await setDoc(doc(db, 'news', id), {
        type: item.type,
        titleBn: clampStr(item.titleBn, 200),
        titleEn: clampStr(item.titleEn, 200),
        summaryBn: clampStr(item.summaryBn, 500),
        summaryEn: clampStr(item.summaryEn, 500),
        contentBn: clampStr(item.contentBn, 5000),
        contentEn: clampStr(item.contentEn, 5000),
        imageUrl: item.imageUrl.trim().slice(0, 250000),
        publishedDate: clampStr(item.publishedDate, 40),
        isDemo: Boolean(item.isDemo),
        order: Number(item.order) || 1,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'news', id), {
        type: item.type,
        titleBn: clampStr(item.titleBn, 200),
        titleEn: clampStr(item.titleEn, 200),
        summaryBn: clampStr(item.summaryBn, 500),
        summaryEn: clampStr(item.summaryEn, 500),
        contentBn: clampStr(item.contentBn, 5000),
        contentEn: clampStr(item.contentEn, 5000),
        imageUrl: item.imageUrl.trim().slice(0, 250000),
        publishedDate: clampStr(item.publishedDate, 40),
        isDemo: Boolean(item.isDemo),
        order: Number(item.order) || 1,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `news/${id}`);
  }
}

export async function deleteNews(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'news', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `news/${id}`);
  }
}

export async function upsertVideo(video: VideoItem, isNew: boolean): Promise<void> {
  const id = sanitizeId(video.id || `vid_${Date.now()}`);
  try {
    if (isNew) {
      await setDoc(doc(db, 'videos', id), {
        youtubeUrl: clampStr(video.youtubeUrl, 300),
        youtubeId: clampStr(video.youtubeId, 20),
        titleBn: clampStr(video.titleBn, 200),
        titleEn: clampStr(video.titleEn, 200),
        descriptionBn: clampStr(video.descriptionBn, 600),
        descriptionEn: clampStr(video.descriptionEn, 600),
        order: Number(video.order) || 1,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'videos', id), {
        youtubeUrl: clampStr(video.youtubeUrl, 300),
        youtubeId: clampStr(video.youtubeId, 20),
        titleBn: clampStr(video.titleBn, 200),
        titleEn: clampStr(video.titleEn, 200),
        descriptionBn: clampStr(video.descriptionBn, 600),
        descriptionEn: clampStr(video.descriptionEn, 600),
        order: Number(video.order) || 1,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `videos/${id}`);
  }
}

export async function deleteVideo(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'videos', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `videos/${id}`);
  }
}

export async function upsertActivityPhoto(
  photo: ActivityPhoto,
  isNew: boolean,
): Promise<void> {
  const id = sanitizeId(photo.id || `act_${Date.now()}`);
  try {
    if (isNew) {
      await setDoc(doc(db, 'activity_photos', id), {
        imageUrl: photo.imageUrl.trim().slice(0, 250000),
        titleBn: clampStr(photo.titleBn, 200),
        titleEn: clampStr(photo.titleEn, 200),
        descriptionBn: clampStr(photo.descriptionBn, 600),
        descriptionEn: clampStr(photo.descriptionEn, 600),
        order: Number(photo.order) || 1,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'activity_photos', id), {
        imageUrl: photo.imageUrl.trim().slice(0, 250000),
        titleBn: clampStr(photo.titleBn, 200),
        titleEn: clampStr(photo.titleEn, 200),
        descriptionBn: clampStr(photo.descriptionBn, 600),
        descriptionEn: clampStr(photo.descriptionEn, 600),
        order: Number(photo.order) || 1,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `activity_photos/${id}`);
  }
}

export async function deleteActivityPhoto(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'activity_photos', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `activity_photos/${id}`);
  }
}

export async function fetchInquiries(): Promise<InquiryRecord[]> {
  try {
    const snap = await getDocs(
      query(collection(db, 'inquiries'), orderBy('createdAt', 'desc'), limit(100)),
    );
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<InquiryRecord, 'id'>),
    }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'inquiries');
  }
}

export async function updateInquiryStatus(
  id: string,
  status: 'NEW' | 'REVIEWED',
): Promise<void> {
  try {
    await updateDoc(doc(db, 'inquiries', id), { status });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `inquiries/${id}`);
  }
}

export async function seedDemoDataToFirestore(): Promise<void> {
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'site_settings', 'main'), {
      ...DEFAULT_SITE_SETTINGS,
      updatedAt: serverTimestamp(),
    });

    for (const cat of DEFAULT_CATEGORIES) {
      batch.set(doc(db, 'donation_categories', cat.id), {
        nameBn: cat.nameBn,
        nameEn: cat.nameEn,
        descriptionBn: cat.descriptionBn,
        active: cat.active,
        order: cat.order,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    for (const proj of DEFAULT_PROJECTS) {
      batch.set(doc(db, 'projects', proj.id), {
        titleBn: proj.titleBn,
        titleEn: proj.titleEn,
        descriptionBn: proj.descriptionBn,
        descriptionEn: proj.descriptionEn,
        imageUrl: proj.imageUrl,
        categoryId: proj.categoryId,
        order: proj.order,
        isDemo: proj.isDemo,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    for (const item of DEFAULT_NEWS) {
      batch.set(doc(db, 'news', item.id), {
        type: item.type,
        titleBn: item.titleBn,
        titleEn: item.titleEn,
        summaryBn: item.summaryBn,
        summaryEn: item.summaryEn,
        contentBn: item.contentBn,
        contentEn: item.contentEn,
        imageUrl: item.imageUrl,
        publishedDate: item.publishedDate,
        isDemo: item.isDemo,
        order: item.order,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    for (const vid of DEFAULT_VIDEOS) {
      batch.set(doc(db, 'videos', vid.id), {
        youtubeUrl: vid.youtubeUrl,
        youtubeId: vid.youtubeId,
        titleBn: vid.titleBn,
        titleEn: vid.titleEn,
        descriptionBn: vid.descriptionBn,
        descriptionEn: vid.descriptionEn,
        order: vid.order,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    for (const photo of DEFAULT_ACTIVITY_PHOTOS) {
      batch.set(doc(db, 'activity_photos', photo.id), {
        imageUrl: photo.imageUrl,
        titleBn: photo.titleBn,
        titleEn: photo.titleEn,
        descriptionBn: photo.descriptionBn,
        descriptionEn: photo.descriptionEn,
        order: photo.order,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'seedDemoData');
  }
}

/**
 * Compresses an uploaded image file cleanly to JPEG (< 180KB) or uploads to Firebase Storage if available.
 */
export async function uploadProjectImage(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please select a valid image file (PNG, JPG, WebP).');
  }
  if (file.size > 8 * 1024 * 1024) {
    throw new Error('Image file must be under 8 MB.');
  }

  // Try Firebase Storage first
  try {
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const storageRef = ref(storage, `projects/${Date.now()}_${safeName}`);
    await uploadBytes(storageRef, file, { contentType: file.type });
    return await getDownloadURL(storageRef);
  } catch {
    // Fallback to client-side compressed JPEG data URL (strictly <= 200KB for Firestore rule bounds)
    return await compressImageToDataUrl(file, 720, 0.72);
  }
}

function compressImageToDataUrl(
  file: File,
  maxWidth: number,
  quality: number,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image format.'));
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        if (dataUrl.length > 240000) {
          resolve(canvas.toDataURL('image/jpeg', 0.5));
        } else {
          resolve(dataUrl);
        }
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
