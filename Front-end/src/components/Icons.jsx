const paths = {
  arrow: <><path d="M4 12h15"/><path d="m13 6 6 6-6 6"/></>,
  left: <><path d="M20 12H5"/><path d="m11 6-6 6 6 6"/></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/></>,
  bed: <><path d="M3 18v-9m18 9v-6a2 2 0 0 0-2-2H7a4 4 0 0 0-4 4m0 2h18M7 10V7h10a2 2 0 0 1 2 2v1"/></>,
  user: <><circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/></>,
  search: <><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></>,
  refresh: <><path d="M20 7v5h-5M4 17v-5h5"/><path d="M5 9a8 8 0 0 1 14-2l1 5M4 12l1 5a8 8 0 0 0 14-2"/></>,
  close: <><path d="m6 6 12 12M18 6 6 18"/></>,
  menu: <><path d="M3 7h18M3 12h18M3 17h18"/></>,
}
export function Icon({ name, size = 20 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}
export function HovaraMark() {
  return <svg className="hovara-mark" viewBox="0 0 64 64" aria-hidden="true">
    <path fill="currentColor" fillRule="evenodd" d="M14 2h36c6.6 0 12 5.4 12 12v36c0 6.6-5.4 12-12 12H14C7.4 62 2 56.6 2 50V14C2 7.4 7.4 2 14 2Zm2 13h9v14l14-6v-8h9v34h-9V34l-14 6v9h-9V15Z"/>
  </svg>
}
