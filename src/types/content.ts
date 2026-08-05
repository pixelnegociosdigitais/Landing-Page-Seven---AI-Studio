import { Timestamp } from 'firebase/firestore';

export type ContentCategory = 'EDUCAÇÃO' | 'EMPRESAS' | 'FORMAÇÕES';
export type ContentStatus = 'draft' | 'published';

export interface ContentItem {
  id: string;
  title: string;
  category: ContentCategory;
  description: string;
  content: string;
  readTime: string;
  status: ContentStatus;
  featured: boolean;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
  publishedAt: Timestamp | null;
  createdByUid: string;
  updatedByUid: string;
}

export interface ContentInput {
  title: string;
  category: ContentCategory;
  description: string;
  content: string;
  readTime: string;
  status: ContentStatus;
  featured: boolean;
}
