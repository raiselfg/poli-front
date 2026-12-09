import { ofetch } from 'ofetch';

export const apiBase = import.meta.env.VITE_API_URL;

export const api = ofetch.create({
  baseURL: apiBase,
  credentials: 'include',
  cache: 'no-store',
  retry: 0,
  onResponseError({ response, request }) {
    if (
      response.status === 401 &&
      !String(request).includes('/auth/login') &&
      window.location.pathname !== '/auth/login'
    ) {
      window.location.assign('/auth/login');
    }
  },
});
