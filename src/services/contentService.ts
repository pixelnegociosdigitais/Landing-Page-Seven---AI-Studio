import {
  collection,
  doc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  where,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { ContentItem, ContentInput } from '../types/content';

const COLLECTION_NAME = 'contents';

function getTimestampMillis(value: Timestamp | null): number {
  return value?.toMillis?.() ?? 0;
}

export async function listPublishedContents(): Promise<ContentItem[]> {
  const contentsRef = collection(db, COLLECTION_NAME);
  const q = query(contentsRef, where('status', '==', 'published'));
  const snapshot = await getDocs(q);

  const items: ContentItem[] = [];
  snapshot.forEach((docSnap) => {
    const data = docSnap.data();
    items.push({
      id: docSnap.id,
      title: data.title || '',
      category: data.category || 'EDUCAÇÃO',
      description: data.description || '',
      content: data.content || '',
      readTime: data.readTime || '',
      status: data.status || 'published',
      featured: Boolean(data.featured),
      createdAt: data.createdAt instanceof Timestamp ? data.createdAt : null,
      updatedAt: data.updatedAt instanceof Timestamp ? data.updatedAt : null,
      publishedAt: data.publishedAt instanceof Timestamp ? data.publishedAt : null,
      createdByUid: data.createdByUid || '',
      updatedByUid: data.updatedByUid || '',
    });
  });

  items.sort((a, b) => {
    const timeA = getTimestampMillis(a.updatedAt) || getTimestampMillis(a.createdAt);
    const timeB = getTimestampMillis(b.updatedAt) || getTimestampMillis(b.createdAt);
    return timeB - timeA;
  });

  return items;
}

export async function listAdminContents(): Promise<ContentItem[]> {
  const contentsRef = collection(db, COLLECTION_NAME);
  let snapshot;

  try {
    const q = query(contentsRef, orderBy('updatedAt', 'desc'));
    snapshot = await getDocs(q);
  } catch (err) {
    // Fallback if index or sorting fails
    snapshot = await getDocs(contentsRef);
  }

  const items: ContentItem[] = [];
  snapshot.forEach((docSnap) => {
    const data = docSnap.data();
    items.push({
      id: docSnap.id,
      title: data.title || '',
      category: data.category || 'EDUCAÇÃO',
      description: data.description || '',
      content: data.content || '',
      readTime: data.readTime || '',
      status: data.status || 'draft',
      featured: Boolean(data.featured),
      createdAt: data.createdAt instanceof Timestamp ? data.createdAt : null,
      updatedAt: data.updatedAt instanceof Timestamp ? data.updatedAt : null,
      publishedAt: data.publishedAt instanceof Timestamp ? data.publishedAt : null,
      createdByUid: data.createdByUid || '',
      updatedByUid: data.updatedByUid || '',
    });
  });

  // Client-side sort fallback if query fallback was used
  items.sort((a, b) => {
    const timeA = a.updatedAt ? a.updatedAt.toMillis() : 0;
    const timeB = b.updatedAt ? b.updatedAt.toMillis() : 0;
    return timeB - timeA;
  });

  return items;
}

export async function createContent(
  input: ContentInput,
  adminUid: string
): Promise<string> {
  if (!adminUid) {
    throw new Error('Usuário não autenticado.');
  }

  const contentsRef = collection(db, COLLECTION_NAME);
  const nowStamp = serverTimestamp();

  const docData = {
    title: input.title.trim(),
    category: input.category,
    description: input.description.trim(),
    content: input.content.trim(),
    readTime: input.readTime.trim(),
    status: input.status,
    featured: Boolean(input.featured),
    createdAt: nowStamp,
    updatedAt: nowStamp,
    publishedAt: input.status === 'published' ? nowStamp : null,
    createdByUid: adminUid,
    updatedByUid: adminUid,
  };

  const docRef = await addDoc(contentsRef, docData);
  return docRef.id;
}

export async function updateContent(
  documentId: string,
  input: ContentInput,
  adminUid: string,
  previousContent?: ContentItem
): Promise<void> {
  if (!adminUid) {
    throw new Error('Usuário não autenticado.');
  }
  if (!documentId) {
    throw new Error('ID do documento inválido.');
  }

  const docRef = doc(db, COLLECTION_NAME, documentId);
  const nowStamp = serverTimestamp();

  let publishedAtValue: any = previousContent?.publishedAt || null;

  if (previousContent) {
    if (previousContent.status === 'draft' && input.status === 'published') {
      publishedAtValue = nowStamp;
    } else if (input.status === 'draft') {
      publishedAtValue = null;
    }
  } else {
    if (input.status === 'published') {
      publishedAtValue = nowStamp;
    } else {
      publishedAtValue = null;
    }
  }

  const updateData = {
    title: input.title.trim(),
    category: input.category,
    description: input.description.trim(),
    content: input.content.trim(),
    readTime: input.readTime.trim(),
    status: input.status,
    featured: Boolean(input.featured),
    updatedAt: nowStamp,
    updatedByUid: adminUid,
    publishedAt: publishedAtValue,
  };

  await updateDoc(docRef, updateData);
}

export async function deleteContent(documentId: string): Promise<void> {
  if (!documentId) {
    throw new Error('ID do documento inválido.');
  }
  const docRef = doc(db, COLLECTION_NAME, documentId);
  await deleteDoc(docRef);
}
