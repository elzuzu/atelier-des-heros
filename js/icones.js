const shapes={
  undo:'<path d="m9 5-6 6 6 6M3 11h11q7 0 7 8"/>',
  redo:'<path d="m15 5 6 6-6 6m6-6H10q-7 0-7 8"/>',
  reset:'<path d="M4 4v6h6M4.2 10A8.3 8.3 0 1 1 5 16"/>',
  close:'<path d="m5 5 14 14M5 19 19 5"/>',
  help:'<circle cx="12" cy="12" r="9"/><path d="M9.4 9a2.7 2.7 0 1 1 4.1 2.3c-1 .6-1.5 1-1.5 2.4M12 17v.1"/>',
  download:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>',
  import:'<path d="M12 15V3m-5 5 5-5 5 5M4 15v5h16v-5"/>',
  share:'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.5 10.5 7-4m-7 7 7 4"/>',
  rotate:'<path d="M4 9c3-6 17-4 17 3 0 6-11 8-17 4m0-13v6h6"/>',
  dice:'<path d="m7 2 14 5-4 15-15-5z"/><path d="M9 7v.1m7 2v.1m-4.4 2.7v.1M7 14.7v.1m7 2v.1" stroke-width="3.2"/>',
  feather:'<path d="M3 21 16 8M6 18l1-7 7-7q5-4 7 0l-2 6-3 1 1 2-5 4z"/>',
  full:'<circle cx="12" cy="4" r="2"/><path d="M5 8h14m-4 1-1 5 2 8m-7-13 1 5-2 8m2-8h4"/>',
  face:'<path d="M5 12C3 7 5 2 12 2s9 5 7 10q-1 8-7 10-6-2-7-10zM7 11l2 1m8-1-2 1m-5 5h4"/>',
  style:'<path d="M3 15C0 5 11-1 16 4c5 1 6 10 4 15l-2-5-1 7-3-12c-3 4-6 5-9 5l1-3z"/>',
  palette:'<path d="M19 16A9 9 0 1 0 9 21c5 1 2-4 5-5 2-.8 3 1 5 0z"/><path d="M7 14v.1M8 9v.1m4-3v.1m4 3v.1" stroke-width="3"/>',
  person:'<circle cx="12" cy="7" r="4"/><path d="M4 21c0-10 16-10 16 0z"/>',
  save:'<path d="M3 14q-2-6 4-6a6 6 0 0 1 11 2q6 2 2 7M7 16l3 3 6-7"/>',
  free:'<path d="M12 2q0 10 10 10-10 0-10 10Q12 12 2 12 12 12 12 2z"/>',
  shield:'<path d="M4 5 12 2l8 3q1 13-8 17Q3 18 4 5zM12 6l-4 5 4 7 4-7z"/>',
  sword:'<path d="M7 15 17 4l4-1-1 5L10 18m-6-6 8 8m-4-4-5 5M4 19l1 1"/>',
  bow:'<path d="M3 3c10 1 17 8 18 18L3 3zm1 17L20 4m-6 1 6-1-1 6M4 16v4h4"/>',
  star:'<path d="m12 2 3 7 7 3-7 3-3 7-3-7-7-3 7-3zM4 4h1m14 0h1M4 20h1m14 0h1"/>',
  heal:'<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>',
  image:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m4 18 6-6 3 3 3-4 5 6"/><circle cx="8" cy="9" r="1.5"/>',
  file:'<path d="M5 2h9l5 5v15H5zM14 2v6h5M9 12h6m-6 4h6"/>',
  copy:'<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M15 6V3H3v12h3"/>'
};
export function glyph(name){
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+shapes[name]+'</svg>';
}
