/// <reference types="google.maps" />

declare global {
  const __GOOGLE_MAPS_API_KEY__: string;

  interface Window {
    gm_authFailure?: () => void;
  }
}

export {};
