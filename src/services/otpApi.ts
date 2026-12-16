import { websiteConfig } from './websiteApi';

export type OtpChannel = 'mobile' | 'email';
type LoginResult = { accessToken: string; user: { id: string; fullName: string; role: string } };

function apiRoot() {
  const base = websiteConfig.apiBase || (import.meta.env.DEV ? 'http://localhost:3000/api' : '');
  if (!base) throw new Error('The sign-in service is not configured.');
  const url = new URL(base, window.location.origin);
  if (!['http:', 'https:'].includes(url.protocol)) throw new Error('Invalid API URL.');
  if (!import.meta.env.DEV && url.protocol !== 'https:') throw new Error('Sign-in requires HTTPS.');
  url.pathname = url.pathname.replace(/\/+$/, '').replace(/\/api(?:\/v1)?$/, '') + '/api/v1';
  url.search = ''; url.hash = '';
  return url.toString().replace(/\/$/, '');
}
export async function post<T>(path: string, body: Record<string, string | number>, accessToken?:string): Promise<T> {
  let response: Response;
  try { response = await fetch(`${apiRoot()}${path}`, {
    method: 'POST', credentials: 'include', cache: 'no-store',
    headers: { 'Content-Type': 'application/json', ...(accessToken?{Authorization:`Bearer ${accessToken}`}:{}) }, body: JSON.stringify(body),
    signal: AbortSignal.timeout(65000),
  }); } catch (error) {
    if (error instanceof DOMException && (error.name === "TimeoutError" || error.name === "AbortError")) throw new Error("The authentication service timed out. Try again.");
    throw new Error("Cannot reach the authentication service. Check the backend URL, connectivity and allowed website origin.");
  }
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const message = payload?.message;
    throw new Error(response.status === 429 ? 'Too many requests. Please try again later.' :
      Array.isArray(message) ? message.join(' ') : typeof message === 'string' ? message : 'Sign-in request failed.');
  }
  if (!payload) throw new Error('Unexpected response from the sign-in service.');
  return payload as T;
}
export function requestCode(channel: OtpChannel, value: string) {
  return post<{message: string}>(`/auth/${channel === 'email' ? 'email-otp' : 'otp'}/request`, { [channel]: value });
}
export async function verifyCode(channel: OtpChannel, value: string, code: string) {
  const result = await post<LoginResult>(`/auth/${channel === 'email' ? 'email-otp' : 'otp'}/verify`, { [channel]: value, code });
  if (!result.accessToken || !result.user?.id) throw new Error('Invalid sign-in response.');
  return result;
}

export function authenticatedPost<T>(path:string,body:Record<string,string|number>,token:string){return post<T>(path,body,token);}
