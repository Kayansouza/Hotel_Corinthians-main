const paths = {
  arrow: <><path d="M4 12h15"/><path d="m13 6 6 6-6 6"/></>,
  left: <><path d="M20 12H5"/><path d="m11 6-6 6 6 6"/></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/></>,
  bed: <><path d="M3 18v-9m18 9v-6a2 2 0 0 0-2-2H7a4 4 0 0 0-4 4m0 2h18M7 10V7h10a2 2 0 0 1 2 2v1"/></>,
  close: <><path d="m6 6 12 12M18 6 6 18"/></>,
  menu: <><path d="M3 7h18M3 12h18M3 17h18"/></>,
}
export function Icon({ name, size = 20 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}
export function Crest() {
  return <svg className="crest" viewBox="0 0 44 52" fill="none" aria-hidden="true">
    <path d="M3 3h38v25c0 10-8 16-19 21C11 44 3 38 3 28V3Z" fill="currentColor"/>
    <path d="M7 7h30v20c0 8-6 14-15 18-9-4-15-10-15-18V7Z" stroke="white" strokeWidth="1.2"/>
    <path d="M12 8v24m6-24v32m8-32v32m6-32v24" stroke="white" strokeWidth="3"/>
    <circle cx="22" cy="22" r="8" fill="currentColor" stroke="white" strokeWidth="1.4"/>
    <path d="m22 17 4 3-2 4h-4l-2-4 4-3Zm-4 3-3-1m11 1 3-1m-9 5-2 4m6-4 2 4" stroke="white" strokeWidth="1.1"/>
  </svg>
}
