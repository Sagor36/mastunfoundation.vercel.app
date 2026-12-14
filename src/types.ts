export type Language = 'bn' | 'en';

export type AppView = 'home' | 'payment' | 'admin';

export type DonationStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface SiteSettings {
  orgNameBn: string;
  orgNameEn: string;
  orgDescriptionBn: string;
  orgDescriptionEn: string;
  addressBn: string;
  addressEn: string;
  phone: string;
  email: string;
  facebookUrl: string;
  youtubeUrl: string;
  whatsappNumber: string;
  bkashNumber: string;
  bkashAccountType: 'Personal' | 'Merchant' | 'Agent';
  bkashInstructionsBn: string;
  bkashInstructionsEn: string;
  updatedAt?: unknown;
}

export interface DonationCategory {
  id: string;
  nameBn: string;
  nameEn: string;
  descriptionBn: string;
  active: boolean;
  order: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Project {
  id: string;
  titleBn: string;
  titleEn: string;
  descriptionBn: string;
  descriptionEn: string;
  imageUrl: string;
  categoryId: string;
  order: number;
  isDemo: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface NewsItem {
  id: string;
  type: 'story' | 'mastul_news';
  titleBn: string;
  titleEn: string;
  summaryBn: string;
  summaryEn: string;
  contentBn: string;
  contentEn: string;
  imageUrl: string;
  publishedDate: string;
  isDemo: boolean;
  order: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface VideoItem {
  id: string;
  youtubeUrl: string;
  youtubeId: string;
  titleBn: string;
  titleEn: string;
  descriptionBn: string;
  descriptionEn: string;
  order: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ActivityPhoto {
  id: string;
  imageUrl: string;
  titleBn: string;
  titleEn: string;
  descriptionBn: string;
  descriptionEn: string;
  order: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface DonationDraft {
  categoryId: string;
  categoryName: string;
  donorName: string;
  donorPhone: string;
  amount: number;
}

export interface DonationRecord {
  id: string;
  categoryId: string;
  categoryName: string;
  donorName: string;
  donorPhone: string;
  amount: number;
  transactionId: string;
  senderPhone: string;
  paymentNumberUsed: string;
  status: DonationStatus;
  adminNote: string;
  verifiedBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface InquiryRecord {
  id: string;
  type: 'volunteer' | 'membership' | 'career' | 'contact';
  name: string;
  phone: string;
  email: string;
  message: string;
  status: 'NEW' | 'REVIEWED';
  createdAt?: unknown;
}
