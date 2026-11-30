export type Grade = { id: number; name: string; position: number };
export type Unit = Grade & { grade_id: number };
export type Attachment = { id: string; name: string; size: number; mime: string };
export type Game = { id: number; unit_id: number; grade_id: number; title: string; description: string; url: string; thumbnail: string; mode: 'tab' | 'embed'; published: number; position: number; files?: Attachment[] };
export type Catalog = { grades: Grade[]; units: Unit[]; games: Game[]; worksheets: Game[]; storageConfigured?: boolean };
export const emptyCatalog: Catalog = { grades: [], units: [], games: [], worksheets: [] };
export type MaterialKind = 'games' | 'worksheets';
export const fileSize = (bytes: number) => bytes < 1024 * 1024 ? `${Math.ceil(bytes/1024)}KB` : `${(bytes/1024/1024).toFixed(1)}MB`;
export const API_BASE = 'https://uutqlurnevtreosvoroq.supabase.co/functions/v1/api';
const ADMIN_TOKEN_KEY = 'math_admin_token';
export const apiUrl = (path: string) => `${API_BASE}${path}`;
export function getAdminToken() { try { return sessionStorage.getItem(ADMIN_TOKEN_KEY) || ''; } catch { return ''; } }
export function setAdminToken(token: string) { try { if (token) sessionStorage.setItem(ADMIN_TOKEN_KEY, token); else sessionStorage.removeItem(ADMIN_TOKEN_KEY); } catch { /* ignore */ } }

export async function request<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const token = getAdminToken();
  const headers: Record<string, string> = { 'content-type': 'application/json', 'x-playground-request': '1' };
  if (token) headers['x-admin-token'] = token;
  const response = await fetch(apiUrl(path), { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  const value = await response.json().catch(() => { throw new Error('지금은 연결이 원활하지 않아요. 잠시 뒤 다시 시도해 주세요.'); });
  if (!response.ok) throw new Error(value.error || '불러오지 못했어요. 다시 시도해 주세요.');
  if (path === '/auth/login' && typeof value?.token === 'string') setAdminToken(value.token);
  if (path === '/auth/logout') setAdminToken('');
  return value;
}
