export const SUPABASE_CONFIG_URL = '/api/env';
export const DEFAULT_CENTER = [-1.286389, 36.817223];

export const PLACEHOLDER_IMAGE = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500">
  <rect width="800" height="500" fill="#d8e3e9"/>
  <rect x="80" y="120" width="560" height="260" rx="22" fill="#ffffff"/>
  <path d="M120 270h130l70-86 98 128 65-72 110 110H120z" fill="#177a72" opacity=".24"/>
  <circle cx="570" cy="160" r="44" fill="#c76d3d" opacity=".42"/>
  <text x="92" y="424" font-family="Arial, sans-serif" font-size="34" font-weight="700" fill="#17202a">CampusRent</text>
</svg>`);

export const state = {
  supabase: null,
  session: null,
  properties: [],
  markers: [],
  map: null,
};
