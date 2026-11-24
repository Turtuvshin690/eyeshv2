'use client';

import { useSyncExternalStore } from 'react';
import type { User } from '@supabase/supabase-js';
import { getSupabase } from './supabase';

export type AuthState = {
  user: User | null;
  /** False until Supabase has reported the stored session (always true without Supabase). */
  ready: boolean;
};

// One subscription shared by every component, so the session is known once
// and stays known across client-side navigation instead of each page
// starting from "signed out".
const SIGNED_OUT_READY: AuthState = { user: null, ready: true };
const PENDING: AuthState = { user: null, ready: false };
let state: AuthState | null = null;
const listeners = new Set<() => void>();
let started = false;

function start() {
  if (started) return;
  started = true;
  const sb = getSupabase();
  if (!sb) return;
  sb.auth.onAuthStateChange((_event, session) => {
    state = { user: session?.user ?? null, ready: true };
    listeners.forEach((listener) => listener());
  });
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  start();
  return () => { listeners.delete(listener); };
}

function getSnapshot(): AuthState {
  if (!getSupabase()) return SIGNED_OUT_READY;
  return state ?? PENDING;
}

// The static export is rendered without a session, so hydrate as "pending".
const getServerSnapshot = (): AuthState => (getSupabase() ? PENDING : SIGNED_OUT_READY);

/** Current user plus whether the session has been read yet. */
export function useAuthState(): AuthState {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/** Current session, or null when signed out, still loading, or when Supabase is not configured. */
export function useAuth(): User | null {
  return useAuthState().user;
}
