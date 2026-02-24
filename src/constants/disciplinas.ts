export const DISCIPLINAS = [
  "Ballet Clásico",
  "Danza Contemporánea",
  "Jazz",
  "Hip Hop",
  "Salsa",
  "Bachata",
  "Tango",
  "Flamenco",
  "Danza Árabe",
  "Acrobacia",
  "Yoga",
  "Pilates",
  "Ritmos Latinos",
  "Danza Folklórica",
  "Tap",
  "Lírica",
  "Danza Urbana",
] as const;

export type NombreDisciplina = (typeof DISCIPLINAS)[number];

export const MESES = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
] as const;
