import type { Notes } from '../../application/ports';

const PREFIX = 'hari-ng-kapuluan/';
export class LocalNotes implements Notes {
  get(key: string): string | null { return localStorage.getItem(PREFIX + key); }
  set(key: string, value: string): void { localStorage.setItem(PREFIX + key, value); }
  remove(key: string): void { localStorage.removeItem(PREFIX + key); }
}
/** A random name for this browser, so that the server knows which device has the kingdom open. */
export function deviceName(notes: Notes): string {
  const known = notes.get('device');
  if (known) return known;
  const name = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('');
  notes.set('device', name);
  return name;
}
