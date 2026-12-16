/** Integration boundary only. No real endpoint is contacted by the migration preview. */
export const websiteConfig = {
  iairUrl: import.meta.env.VITE_IAIR_URL || (import.meta.env.DEV ? 'http://localhost:5174/' : 'https://iair.org.in/'),
  lmsUrl: import.meta.env.VITE_LMS_URL || '',
  apiBase: import.meta.env.VITE_WEBSITE_API_BASE || '',
};
export const unavailable = 'This feature will be connected to the LMS website API during backend integration. No information has been submitted.';
// Proposed endpoint contracts; final routes will follow the existing NestJS implementation.
export const websiteEndpoints = { catalogue:'/website/courses', course:'/website/courses/:slug', register:'/website/registration', otp:'/website/auth/otp', coupon:'/website/coupons/validate', order:'/website/payments/create-order', enquiry:'/website/enquiries', brochure:'/website/brochure-requests' } as const;

// Configure VITE_LMS_URL to the LMS origin or login URL in production.
export const lmsLoginUrl = (() => {
  const base = websiteConfig.lmsUrl || (import.meta.env.DEV ? 'http://localhost:5173/' : '');
  if (!base) return '/student/login';
  try {
    const url = new URL(base, window.location.origin);
    if (!['http:', 'https:'].includes(url.protocol)) return '/student/login';
    url.pathname = url.pathname.replace(/\/+$/, '').replace(/\/login$/, '') + '/login';
    url.search = ''; url.hash = '';
    return url.href;
  } catch { return '/student/login'; }
})();
