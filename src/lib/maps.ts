/** Pull latitude/longitude out of "26.46,83.58" or a pasted Google Maps link. */
export function parseLatLng(input?: string | null): { lat: number; lng: number } | null {
  if (!input) return null;
  const s = decodeURIComponent(input.trim());
  const pats = [/@(-?\d{1,2}\.\d+),\s*(-?\d{1,3}\.\d+)/, /!3d(-?\d{1,2}\.\d+)!4d(-?\d{1,3}\.\d+)/, /[?&](?:q|ll|query)=(-?\d{1,2}\.\d+),\s*(-?\d{1,3}\.\d+)/, /^(-?\d{1,2}\.\d+)\s*[, ]\s*(-?\d{1,3}\.\d+)$/];
  for (const re of pats) {
    const m = s.match(re);
    if (m) { const lat = parseFloat(m[1]), lng = parseFloat(m[2]); if (Math.abs(lat) <= 90 && Math.abs(lng) <= 180) return { lat, lng }; }
  }
  return null;
}
export function satelliteMapSrc(opts: { lat?: number; lng?: number; query: string }) {
  const q = opts.lat != null && opts.lng != null ? `${opts.lat},${opts.lng}` : opts.query;
  return `https://maps.google.com/maps?q=${encodeURIComponent(q)}&t=k&z=18&output=embed`;
}
export function mapsLink(opts: { lat?: number; lng?: number; query: string }) {
  const q = opts.lat != null && opts.lng != null ? `${opts.lat},${opts.lng}` : opts.query;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
}
