// Zustand store holding the app's auth state machine: tokens, the current user (`me`),
// and a `status` that RootNavigator/AuthNavigator/OnboardingNavigator/MainTabs read to
// decide which screens are reachable. Also owns token persistence (via secureTokenStorage)
// and wires itself into the API client so `client.ts` can read the token / react to 401s
// without importing this store directly (see configureApiClient below).
import type { MeResponse } from '@prepstation/shared-types';
import { create } from 'zustand';
import { api, configureApiClient } from '../api/client';
import { tokenStorage } from './secureTokenStorage';

const STORAGE_KEY = 'prepstation.auth.v1';

// The four states of the auth state machine, in the order a fresh install typically
// passes through them:
//   hydrating  -> app just launched, we're checking secure storage for saved tokens
//   signedOut  -> no valid session; user sees the auth (login/register) flow
//   onboarding -> user is authenticated but hasn't finished their student profile yet
//   signedIn   -> authenticated with a complete profile; user sees the main app
type AuthStatus = 'hydrating' | 'signedOut' | 'onboarding' | 'signedIn';

interface AuthState {
  status: AuthStatus;
  accessToken: string | null;
  refreshToken: string | null;
  me: MeResponse | null;
  hydrate: () => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshMe: () => Promise<void>;
  completeOnboarding: (profile: {
    classTier: 'CLASS_6_TO_8' | 'SSC' | 'HSC';
    group?: 'SCIENCE' | 'ARTS' | 'COMMERCE';
    classYear: number;
    medium?: 'BANGLA' | 'ENGLISH';
  }) => Promise<void>;
}

// Saves or clears the token pair in secure storage. Both tokens are written together
// (or removed together) so storage can never end up with a mismatched/partial pair.
async function persist(accessToken: string | null, refreshToken: string | null) {
  if (accessToken && refreshToken) {
    await tokenStorage.setItem(STORAGE_KEY, JSON.stringify({ accessToken, refreshToken }));
  } else {
    await tokenStorage.removeItem(STORAGE_KEY);
  }
}

export const useAuthStore = create<AuthState>((set, get) => ({
  // Every cold start begins in 'hydrating' until hydrate() below resolves it.
  status: 'hydrating',
  accessToken: null,
  refreshToken: null,
  me: null,

  // Runs once at app startup. Attempts to restore a session from secure storage:
  // if tokens exist, verify them by fetching the current user; if that fails (expired/
  // revoked), wipe storage and fall back to signedOut. `status` afterward reflects
  // whether the restored user still needs to complete onboarding.
  hydrate: async () => {
    const raw = await tokenStorage.getItem(STORAGE_KEY);
    if (!raw) {
      set({ status: 'signedOut' });
      return;
    }
    const { accessToken, refreshToken } = JSON.parse(raw);
    set({ accessToken, refreshToken });
    try {
      const me = await api.getMe();
      set({ me, status: me.profile ? 'signedIn' : 'onboarding' });
    } catch {
      await persist(null, null);
      set({ accessToken: null, refreshToken: null, status: 'signedOut' });
    }
  },

  // Creates a new account, persists the returned tokens, then always routes to
  // 'onboarding' since a brand-new account never has a student profile yet.
  register: async (email, password, name) => {
    const tokens = await api.register(email, password, name);
    await persist(tokens.accessToken, tokens.refreshToken);
    set({ accessToken: tokens.accessToken, refreshToken: tokens.refreshToken });
    const me = await api.getMe();
    set({ me, status: 'onboarding' });
  },

  // Signs an existing user in and routes based on whether their profile is complete,
  // same as hydrate() does when restoring a session.
  login: async (email, password) => {
    const tokens = await api.login(email, password);
    await persist(tokens.accessToken, tokens.refreshToken);
    set({ accessToken: tokens.accessToken, refreshToken: tokens.refreshToken });
    const me = await api.getMe();
    set({ me, status: me.profile ? 'signedIn' : 'onboarding' });
  },

  // Clears tokens from both memory and secure storage and drops back to signedOut.
  // Also invoked automatically by the API client's onUnauthorized hook (see below)
  // whenever a request comes back 401, so an expired/revoked token forces sign-out.
  logout: async () => {
    await persist(null, null);
    set({ accessToken: null, refreshToken: null, me: null, status: 'signedOut' });
  },

  // Re-fetches the current user without touching auth status; used to pull in profile
  // changes made elsewhere in the app.
  refreshMe: async () => {
    const me = await api.getMe();
    set({ me });
  },

  // Submits the student profile collected during onboarding and transitions to
  // 'signedIn', which is what unlocks the main tab navigator.
  completeOnboarding: async (profile) => {
    await api.updateProfile({
      classTier: profile.classTier,
      group: profile.group ?? null,
      classYear: profile.classYear,
      medium: profile.medium ?? 'BANGLA',
    });
    const me = await api.getMe();
    set({ me, status: 'signedIn' });
  },
}));

// Bridges this store into the API client without the client importing the store
// (which would create a require cycle, see client.ts). getAccessToken lets every
// request attach the current bearer token; onUnauthorized reacts to a 401 response
// by forcing logout(), so token expiry anywhere in the app funnels back into this
// state machine automatically.
configureApiClient({
  getAccessToken: () => useAuthStore.getState().accessToken,
  onUnauthorized: () => {
    useAuthStore.getState().logout();
  },
});
