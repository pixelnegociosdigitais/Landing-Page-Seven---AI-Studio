import { addDoc, collection, deleteDoc, doc, getDocs, query, serverTimestamp, updateDoc, where } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';

export interface PartnerInput { name: string; logoUrl: string; order: number; active: boolean }
export interface Partner extends PartnerInput { id: string }
const ref = collection(db, 'partners');
export const validPartnerLogo = (url: string) => /^\/uploads\/partners\/[a-f0-9]{32}\.webp$/.test(url);
export async function listPartners(publicOnly = false): Promise<Partner[]> {
  const snapshot = await getDocs(publicOnly ? query(ref, where('active', '==', true)) : ref);
  return snapshot.docs.map(d => {
    const x = d.data();
    return { id: d.id, name: typeof x.name === 'string' ? x.name : '', logoUrl: typeof x.logoUrl === 'string' ? x.logoUrl : '', order: Number.isInteger(x.order) ? x.order : 0, active: x.active === true };
  }).filter(p => validPartnerLogo(p.logoUrl)).sort((a,b) => a.order-b.order || a.name.localeCompare(b.name,'pt-BR') || a.id.localeCompare(b.id));
}
export async function savePartner(input: PartnerInput, id?: string): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Sessão expirada.');
  if (!validPartnerLogo(input.logoUrl) || input.name.trim().length > 120 || !Number.isInteger(input.order) || input.order < 0 || input.order > 9999) throw new Error('Dados inválidos.');
  const data = { ...input, name: input.name.trim(), updatedAt: serverTimestamp(), updatedByUid: uid };
  if (id) await updateDoc(doc(ref,id), data);
  else await addDoc(ref, { ...data, createdAt: serverTimestamp(), createdByUid: uid });
}
export async function removePartner(id: string): Promise<void> { await deleteDoc(doc(ref,id)); }
