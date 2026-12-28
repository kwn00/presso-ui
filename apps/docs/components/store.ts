'use client';
import { useSyncExternalStore } from 'react';
import { blendToString, defaultBlend, parseBlend, saveBlend, type Blend } from '@presso-ui/react';
import type { Flavor } from '../content/types';

/** The blend lives on <html>, where an inline script restores it before the first paint. */
export const firstBlend: Blend = { ...defaultBlend, theme: 'auto' };
const keys = ['theme', 'press', 'height', 'density'] as const;
const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; };
const tell = () => listeners.forEach((fn) => fn());
const readBlendName = () => keys.map((key) => document.documentElement.getAttribute(`data-ps-${key}`) ?? firstBlend[key]).join('-');

export function useBlend() {
  const name = useSyncExternalStore(subscribe, readBlendName, () => blendToString(firstBlend));
  const blend = parseBlend(name);
  const change = (key: keyof Blend, value: string) => {
    const next = { ...blend, [key]: value } as Blend;
    saveBlend(next);
    if (location.hash) history.replaceState(null, '', `#${blendToString(next)}`);
    tell();
  };
  return { blend, name, change };
}

const local = <T extends string>(key: string, first: T, allowed: readonly T[]) => {
  let memory: T | undefined;
  const get = () => {
    if (memory) return memory;
    try { memory = allowed.find((v) => v === localStorage.getItem(key)); } catch { /* storage refused */ }
    return (memory ??= first);
  };
  return () => [useSyncExternalStore(subscribe, get, () => first), (value: T) => {
    memory = value;
    try { localStorage.setItem(key, value); } catch { /* storage refused */ }
    tell();
  }] as const;
};
export const useFlavor = local<Flavor>('presso-flavor', 'react', ['react', 'css', 'tailwind']);

let sound = false;
export const useSound = () => [useSyncExternalStore(subscribe, () => sound, () => false), (on: boolean) => { sound = on; tell(); }] as const;
