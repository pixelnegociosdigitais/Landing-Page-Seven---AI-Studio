import { Timestamp } from 'firebase/firestore';

export interface ContentCategoryItem {
  id: string;
  name: string;
  slug: string;
  active: boolean;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
  createdByUid: string;
  updatedByUid: string;
}

export interface ContentCategoryInput {
  name: string;
  active: boolean;
}
