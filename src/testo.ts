// Testo sicuro nell'HTML e date scritte all'italiana.

const SPECIALI: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

export const pulisci = (testo: string) => testo.replace(/[&<>"']/g, (c) => SPECIALI[c]!);

const lunga = new Intl.DateTimeFormat('it-IT', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const breve = new Intl.DateTimeFormat('it-IT', { day: 'numeric', month: 'short', timeZone: 'UTC' });

const giorno = (iso: string) => new Date(`${iso}T12:00:00Z`);

export const dataLunga = (iso: string) => lunga.format(giorno(iso));
export const dataBreve = (iso: string) => breve.format(giorno(iso));
export const piuGiorni = (iso: string, n: number) =>
  new Date(giorno(iso).getTime() + n * 86_400_000).toISOString().slice(0, 10);
