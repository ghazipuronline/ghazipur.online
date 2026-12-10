import type { Key } from "./i18n/dict";

export interface Place { key: string; title: Key; text: Key; src: string; hue: number }

/** Ghazipur photos live in /public/ghazipur. Replace any file with your own photo using the same name. */
export const HERO_IMAGE = "/ghazipur/register-hero.webp";
export const CITY_ART = "/ghazipur/city-art.webp";
export const PLACES: Place[] = [
  { key: "tomb", title: "place.tomb", text: "place.tombText", src: "/ghazipur/cornwallis-tomb.jpg", hue: 215 },
  { key: "ghat", title: "place.ghat", text: "place.ghatText", src: "/ghazipur/ghat-morning.jpg", hue: 28 },
  { key: "station", title: "place.station", text: "place.stationText", src: "/ghazipur/ghazipur-city.jpg", hue: 230 },
];
