'use client';
import { useSyncExternalStore } from 'react';
import { blendToString, defaultBlend, parseBlend, saveBlend, type Blend } from '@presso-ui/react';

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

let sound = false;
export const useSound = () => [useSyncExternalStore(subscribe, () => sound, () => false), (on: boolean) => { sound = on; tell(); }] as const;
