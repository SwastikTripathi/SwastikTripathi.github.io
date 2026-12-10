// Gilt-stamped emblems, one per volume. 48x48 line drawings, stroke = currentColor.
const S = (body) => `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
export const DIYA = `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M24 7c-3 4-4.5 7-4.5 9.5a4.5 4.5 0 0 0 9 0C28.5 14 27 11 24 7z" fill="currentColor" fill-opacity=".3"/><path d="M7 26c3 7.5 9 11 17 11s14-3.5 17-11c-5 2-11 3-17 3S12 28 7 26z"/><path d="M18 42h12M24 37v5"/></svg>`;
export const EMBLEM = {
  jee2: S(`<circle cx="24" cy="24" r="3" fill="currentColor"/><ellipse cx="24" cy="24" rx="19" ry="7"/><ellipse cx="24" cy="24" rx="19" ry="7" transform="rotate(60 24 24)"/><ellipse cx="24" cy="24" rx="19" ry="7" transform="rotate(120 24 24)"/>`),
  jee1: S(`<path d="M24 6L8 40h32z"/><path d="M24 6v34M16 23h16" stroke-width="1"/><circle cx="24" cy="23" r="3"/><path d="M10 44h28" stroke-width="1"/>`),
  neet2: S(`<path d="M16 4c0 10 16 10 16 20S16 34 16 44M32 4c0 10-16 10-16 20s16 10 16 20"/><path d="M18 9h12M20 15h8M20 33h8M18 39h12" stroke-width="1.1"/>`),
  neet1: S(`<path d="M14 6v12a10 10 0 0 0 20 0V6"/><path d="M11 6h6M31 6h6" stroke-width="1.2"/><path d="M24 28v6a7 7 0 0 0 14 0v-3"/><circle cx="38" cy="28" r="3.2"/>`),
  found: S(`<path d="M10 38L34 14l4 4-24 24H10z"/><path d="M30 18l4 4M10 38l4 4" stroke-width="1.1"/><path d="M6 10h20M6 10v6M12 10v4M18 10v6M24 10v4" stroke-width="1.1"/>`),
  caf: S(`<rect x="11" y="6" width="26" height="36" rx="2.5"/><rect x="15" y="10" width="18" height="8" rx="1" stroke-width="1.1"/>${[0, 1, 2].map((r) => [0, 1, 2].map((c) => `<circle cx="${17 + c * 7}" cy="${25 + r * 6}" r="1.6"/>`).join("")).join("")}`),
  cai: S(`<path d="M24 6v34M14 40h20M10 12h28"/><path d="M10 12l-6 14h12zM38 12l-6 14h12z" stroke-width="1.2"/><path d="M4 26c0 3 3 5 6 5s6-2 6-5M32 26c0 3 3 5 6 5s6-2 6-5" stroke-width="1.2"/><circle cx="24" cy="8" r="2"/>`),
  crash: S(`<circle cx="24" cy="27" r="16"/><path d="M24 27V17M24 27l7 5"/><path d="M20 5h8M24 5v6M37 12l3-3" stroke-width="1.2"/>`),
  story: S(`<path d="M24 7c-3 4-4 7-4 9a4 4 0 0 0 8 0c0-2-1-5-4-9z"/><path d="M8 26c3 7 9 10 16 10s13-3 16-10c-5 2-10 3-16 3S13 28 8 26z"/><path d="M18 41h12" stroke-width="1.1"/><path d="M14 13l-3-2M34 13l3-2M24 3V1" stroke-width="1"/>`),
  faculty: S(`<circle cx="16" cy="17" r="5"/><circle cx="32" cy="17" r="5"/><path d="M6 38c0-7 4-12 10-12s10 5 10 12M22 38c0-7 4-12 10-12s10 5 10 12"/><path d="M4 42h40" stroke-width="1"/>`),
  results: S(`<path d="M16 8h16v10a8 8 0 0 1-16 0z"/><path d="M16 11H9c0 6 3 9 8 9M32 11h7c0 6-3 9-8 9"/><path d="M24 26v8M17 40h14l-2-6H19z"/>`),
  timetable: S(`<rect x="6" y="9" width="36" height="32" rx="2.5"/><path d="M6 17h36M15 5v8M33 5v8" stroke-width="1.2"/>${[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => `<rect x="${11 + c * 7.4}" y="${21.5 + r * 6.2}" width="4" height="3" rx=".6" stroke-width="1"/>`).join("")).join("")}`),
  fees: S(`<path d="M16 13h16M16 19h16M16 13c10 0 10 13 0 13l14 11"/><circle cx="24" cy="24" r="20" stroke-width="1"/>`),
  faq: S(`<path d="M8 10h32v22H22l-8 7v-7H8z"/><path d="M20 17c0-3 2-4 4-4s4 1.5 4 3.6c0 3-4 3-4 6" stroke-width="1.4"/><circle cx="24" cy="27" r="1" fill="currentColor"/>`),
  enquire: S(`<rect x="6" y="12" width="36" height="25" rx="2"/><path d="M6 14l18 13 18-13"/><path d="M30 40l12-12 3 3-12 12h-3z" stroke-width="1.2"/>`),
};

// Engraved, faceless faculty portraits: line-drawn busts in an oval, varied by hair, glasses and drape.
export function portrait(k) {
  const hair = [
    `<path d="M15 21c0-7 4-11 9-11s9 4 9 11c-2-4-5-6-9-6s-7 2-9 6z" fill="currentColor" fill-opacity=".35"/>`,
    `<path d="M14 24c-1-9 3-14 10-14s11 5 10 14c-1 6-2 9-1 13-4-3-3-9-3-13 0-4-3-6-6-6s-6 2-6 6c0 4 1 10-3 13 1-4 0-7-1-13z" fill="currentColor" fill-opacity=".35"/>`,
    `<path d="M15 20c1-6 5-9 9-9s8 3 9 9c-3-2-6-3-9-3s-6 1-9 3z" fill="currentColor" fill-opacity=".35"/><circle cx="24" cy="9" r="3.4" fill="currentColor" fill-opacity=".35"/>`,
    `<path d="M16 18c2-5 5-7 8-7s6 2 8 7" stroke-dasharray="1.6 1.6"/>`,
    `<path d="M14 23c0-8 4-12 10-12s10 4 10 12c0 0-3-7-10-7s-10 7-10 7z" fill="currentColor" fill-opacity=".35"/><path d="M33 22c2 5 2 11-1 15"/>`,
    `<path d="M15 19c1-5 4-8 9-8s8 3 9 8l-1 2c-2-3-5-4-8-4s-6 1-8 4z" fill="currentColor" fill-opacity=".35"/>`,
  ][k % 6];
  const specs = k % 3 === 0 ? `<circle cx="20.5" cy="23.5" r="2.6" stroke-width="1"/><circle cx="27.5" cy="23.5" r="2.6" stroke-width="1"/><path d="M23.1 23.5h1.8" stroke-width="1"/>` : "";
  const drape = k % 2 ? `<path d="M10 46c1-7 6-11 14-11s13 4 14 11"/><path d="M17 37l7 9 7-9" stroke-width="1.1"/>` : `<path d="M10 46c1-7 6-11 14-11s13 4 14 11"/><path d="M24 35v11M18 37c1 3 3 5 6 6M30 37c-1 3-3 5-6 6" stroke-width="1.1"/>`;
  return `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="24" cy="24" r="22.5" stroke-width=".8" stroke-dasharray="1 2.2"/><ellipse cx="24" cy="23" rx="8.6" ry="10.4"/><path d="M21 34v-2.4M27 34v-2.4" stroke-width="1"/>${hair}${specs}${drape}</svg>`;
}
