import { auth } from '../lib/firebase';

export type MediaKind = 'news' | 'partners';
export interface UploadedImage {
  url: string;
  width: number;
  height: number;
  bytes: number;
}
async function request<T>(endpoint: string, body: FormData | string): Promise<T> {
  const user = auth.currentUser;
  if (!user) throw new Error('Sessão expirada. Faça login novamente.');
  const token = await user.getIdToken();
  const headers: Record<string, string> = { Authorization: 'Bearer ' + token };
  if (typeof body === 'string') headers['Content-Type'] = 'application/json';
  const response = await fetch('/api/' + endpoint, { method: 'POST', headers, body, cache: 'no-store' });
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) throw new Error(data?.error || 'Serviço de imagens indisponível.');
  return data as T;
}
export async function uploadImage(kind: MediaKind, image: File): Promise<UploadedImage> {
  const limit = (kind === 'news' ? 10 : 5) * 1024 * 1024;
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(image.type)) throw new Error('Use JPG, PNG ou WebP.');
  if (image.size > limit || image.size === 0) throw new Error('Tamanho de imagem inválido.');
  const body = new FormData();
  body.append('kind', kind);
  body.append('image', image);
  return request<UploadedImage>('upload.php', body);
}
export async function deleteImage(url: string): Promise<void> {
  await request<{ success: boolean }>('delete.php', JSON.stringify({ url }));
}
