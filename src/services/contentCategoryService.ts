import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  query,
  orderBy,
  where,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { ContentCategoryItem, ContentCategoryInput } from '../types/contentCategory';
import { generateCategorySlug } from '../lib/categorySlug';

const COLLECTION_NAME = 'contentCategories';

export async function listAdminCategories(): Promise<ContentCategoryItem[]> {
  const q = query(collection(db, COLLECTION_NAME), orderBy('name', 'asc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((docSnap) => {
    const data = docSnap.data();
    return {
      id: docSnap.id,
      name: data.name || '',
      slug: data.slug || docSnap.id,
      active: Boolean(data.active),
      createdAt: data.createdAt || null,
      updatedAt: data.updatedAt || null,
      createdByUid: data.createdByUid || '',
      updatedByUid: data.updatedByUid || '',
    } as ContentCategoryItem;
  });
}

export async function createContentCategory(
  input: ContentCategoryInput,
  adminUid: string
): Promise<void> {
  if (!adminUid) {
    throw new Error('Usuário não autenticado.');
  }

  const rawName = input.name || '';
  const trimmed = rawName.trim().replace(/\s+/g, ' ');

  if (!trimmed) {
    throw new Error('Nome da categoria é obrigatório.');
  }

  if (trimmed.length < 2 || trimmed.length > 60) {
    throw new Error('O nome deve possuir entre 2 e 60 caracteres.');
  }

  // Convert final name to uppercase, preserving accents
  const finalName = trimmed.toUpperCase();

  // Generate slug
  const slug = generateCategorySlug(finalName);
  if (slug.length < 2 || slug.length > 80) {
    throw new Error('Não foi possível gerar um identificador válido para esta categoria.');
  }

  // Check if document already exists using getDoc
  const docRef = doc(db, COLLECTION_NAME, slug);
  const docSnap = await getDoc(docRef);
  if (docSnap.exists()) {
    throw new Error('Já existe uma categoria com este nome ou identificador.');
  }

  try {
    // Write document using setDoc (doc ID = slug)
    await setDoc(docRef, {
      name: finalName,
      slug: slug,
      active: Boolean(input.active),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      createdByUid: adminUid,
      updatedByUid: adminUid,
    });
  } catch (err: unknown) {
    console.error('Error in createContentCategory:', err);
    throw new Error('Não foi possível salvar a categoria. Tente novamente.');
  }
}

export async function toggleContentCategoryActive(
  category: ContentCategoryItem,
  newActive: boolean,
  adminUid: string
): Promise<void> {
  if (!adminUid) {
    throw new Error('Usuário não autenticado.');
  }

  const docRef = doc(db, COLLECTION_NAME, category.id);
  await updateDoc(docRef, {
    active: newActive,
    updatedAt: serverTimestamp(),
    updatedByUid: adminUid,
  });
}

export async function listActiveContentCategories(): Promise<ContentCategoryItem[]> {
  const q = query(
    collection(db, COLLECTION_NAME),
    where('active', '==', true)
  );
  const snapshot = await getDocs(q);
  const items = snapshot.docs.map((docSnap) => {
    const data = docSnap.data();
    return {
      id: docSnap.id,
      name: data.name || '',
      slug: data.slug || docSnap.id,
      active: Boolean(data.active),
      createdAt: data.createdAt || null,
      updatedAt: data.updatedAt || null,
      createdByUid: data.createdByUid || '',
      updatedByUid: data.updatedByUid || '',
    } as ContentCategoryItem;
  });

  return items.sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
}
