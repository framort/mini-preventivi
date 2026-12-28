// Listino INVENTATO: prezzi e aliquote sono esempi, non un riferimento di mercato.

export type VoceListino = {
  codice: string;
  categoria: string;
  descrizione: string;
  um: string;
  /** Centesimi. */
  prezzo: number;
  /** Centesimi di punto, di esempio. */
  iva: number;
};

const gruppo = (categoria: string, righe: [string, string, string, number, number?][]): VoceListino[] =>
  righe.map(([codice, descrizione, um, prezzo, iva = 1000]) => ({ codice, categoria, descrizione, um, prezzo, iva }));

export const LISTINO: VoceListino[] = [
  ...gruppo('Demolizioni', [
    ['DEM01', 'Rimozione dei sanitari esistenti', 'pz', 3500],
    ['DEM02', 'Demolizione di rivestimento a parete', 'mq', 1450],
    ['DEM03', 'Demolizione di pavimento e sottofondo', 'mq', 2200],
    ['DEM04', 'Rimozione di vasca o piatto doccia', 'pz', 9500],
    ['DEM05', 'Carico e trasporto macerie in discarica', 'mc', 8800],
  ]),
  ...gruppo('Muratura', [
    ['MUR01', 'Scavo a sezione per fondazione', 'mc', 6500],
    ['MUR02', 'Fondazione in calcestruzzo armato', 'mc', 19500],
    ['MUR03', 'Muratura in blocchi di calcestruzzo', 'mq', 5800],
    ['MUR04', 'Tramezza in laterizio forato', 'mq', 4200],
    ['MUR05', 'Intonaco civile a due mani', 'mq', 2650],
    ['MUR06', 'Copertina in pietra sopra il muretto', 'm', 3800],
    ['MUR07', 'Chiusura di tracce e rappezzi', 'a corpo', 22000],
  ]),
  ...gruppo('Impianto idraulico', [
    ['IDR01', 'Rifacimento dei punti acqua e scarico', 'p.to', 14500],
    ['IDR02', 'Collettore con valvole di intercettazione', 'pz', 18500],
    ['IDR03', 'Cassetta di risciacquo da incasso con telaio', 'pz', 24000, 2200],
    ['IDR04', 'Posa dei sanitari, escluso il loro costo', 'pz', 8500],
    ['IDR05', 'Piatto doccia ribassato 80 × 120', 'pz', 26500, 2200],
    ['IDR06', 'Miscelatore doccia da incasso', 'pz', 19800, 2200],
    ['IDR07', 'Prova di tenuta dell’impianto', 'a corpo', 9000],
  ]),
  ...gruppo('Impianto elettrico', [
    ['ELE01', 'Punto luce o presa con traccia', 'p.to', 6200],
    ['ELE02', 'Linea dedicata dal quadro', 'pz', 14800],
    ['ELE03', 'Interruttore differenziale', 'pz', 9600],
    ['ELE04', 'Aspiratore con temporizzatore', 'pz', 13500],
  ]),
  ...gruppo('Massetti e pavimenti', [
    ['PAV01', 'Massetto tradizionale tirato a livello', 'mq', 2400],
    ['PAV02', 'Guaina impermeabilizzante', 'mq', 2100],
    ['PAV03', 'Posa di gres a colla', 'mq', 3400],
    ['PAV04', 'Fornitura di gres porcellanato', 'mq', 2900, 2200],
    ['PAV05', 'Battiscopa in gres, fornitura e posa', 'm', 1250],
    ['PAV06', 'Levigatura e lucidatura di pavimento', 'mq', 2800],
  ]),
  ...gruppo('Rivestimenti', [
    ['RIV01', 'Posa di rivestimento a parete', 'mq', 3600],
    ['RIV02', 'Fornitura di piastrelle da rivestimento', 'mq', 2750, 2200],
    ['RIV03', 'Profili in alluminio sugli spigoli', 'm', 950],
    ['RIV04', 'Stuccatura delle fughe e sigillature', 'a corpo', 14000],
  ]),
  ...gruppo('Tinteggiatura', [
    ['TIN01', 'Protezione di pavimenti e mobili', 'a corpo', 12000],
    ['TIN02', 'Raschiatura e stuccatura delle pareti', 'mq', 450],
    ['TIN03', 'Fissativo isolante', 'mq', 280],
    ['TIN04', 'Idropittura traspirante, due mani', 'mq', 780],
    ['TIN05', 'Trattamento antimuffa', 'mq', 950],
    ['TIN06', 'Smalto su porte e telai', 'pz', 6800],
    ['TIN07', 'Smalto su termosifone', 'pz', 4500],
  ]),
  ...gruppo('Infissi e porte', [
    ['INF01', 'Porta interna con telaio, posata', 'pz', 38500],
    ['INF02', 'Controtelaio per porta scorrevole', 'pz', 29000, 2200],
    ['INF03', 'Davanzale in pietra', 'm', 8900],
  ]),
  ...gruppo('Cantiere e pratiche', [
    ['CAN01', 'Allestimento e sgombero del cantiere', 'a corpo', 18000],
    ['CAN02', 'Pulizia finale', 'a corpo', 15000],
    ['CAN03', 'Ponteggio interno su ruote', 'giorno', 3500],
    ['CAN04', 'Dichiarazione di conformità degli impianti', 'a corpo', 12000],
  ]),
];

export const CATEGORIE = [...new Set(LISTINO.map((v) => v.categoria))];

/** Raggruppa nell'ordine del cantiere; le categorie sconosciute vanno in fondo. */
export function perCategoria<T extends { categoria: string }>(voci: T[]): [string, T[]][] {
  const nomi = [...new Set([...CATEGORIE, ...voci.map((v) => v.categoria)])];
  return nomi.map((c) => [c, voci.filter((v) => v.categoria === c)] as [string, T[]]).filter(([, del]) => del.length);
}
