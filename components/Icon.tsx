// Minimal stroke icon set (24px grid, 1.75 stroke), drawn for this site.
const paths: Record<string, React.ReactNode> = {
  code: (<><path d="m8 7-5 5 5 5" /><path d="m16 7 5 5-5 5" /><path d="m13.5 4-3 16" /></>),
  workflow: (<><rect x="3" y="3" width="7" height="6" rx="1.5" /><rect x="14" y="15" width="7" height="6" rx="1.5" /><path d="M6.5 9v3.5a2 2 0 0 0 2 2H14" /><path d="m11.5 12 2.5 2.5-2.5 2.5" /></>),
  transform: (<><path d="M4 12a8 8 0 0 1 13.7-5.6L20 8.5" /><path d="M20 4v4.5h-4.5" /><path d="M20 12a8 8 0 0 1-13.7 5.6L4 15.5" /><path d="M4 20v-4.5h4.5" /></>),
  layers: (<><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 13 9 5 9-5" /><path d="m3 17.5 9 4.5 9-4.5" opacity=".55" /></>),
  database: (<><ellipse cx="12" cy="5.5" rx="8" ry="2.5" /><path d="M4 5.5v6.5c0 1.4 3.6 2.5 8 2.5s8-1.1 8-2.5V5.5" /><path d="M4 12v6.5C4 19.9 7.6 21 12 21s8-1.1 8-2.5V12" /></>),
  scale: (<><path d="M4 20V10" /><path d="M10 20V4" /><path d="M16 20v-7" /><path d="M21 20H3" /><path d="m14 6 3-3 3 3" /><path d="M17 3v6" /></>),
  users: (<><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20a6.5 6.5 0 0 1 13 0" /><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8" /><path d="M18 14.2a6.5 6.5 0 0 1 3.5 5.8" /></>),
  invoice: (<><path d="M6 3h9l4 4v14H6z" /><path d="M15 3v4h4" /><path d="M9 11h7M9 14.5h7M9 18h4" /></>),
  receipt: (<><path d="M5 3h14v18l-2.3-1.5L14.3 21 12 19.5 9.7 21l-2.4-1.5L5 21z" /><path d="M9 8h6M9 11.5h6" /><path d="M9 15h3" /></>),
  idcard: (<><rect x="3" y="5" width="18" height="14" rx="2" /><circle cx="9" cy="11" r="2.2" /><path d="M5.8 16a3.4 3.4 0 0 1 6.4 0" /><path d="M14.5 10h4M14.5 13.5h3" /></>),
  calculator: (<><rect x="5" y="2.5" width="14" height="19" rx="2" /><rect x="8" y="5.5" width="8" height="4" rx="1" /><path d="M8.5 13h.01M12 13h.01M15.5 13h.01M8.5 16.5h.01M12 16.5h.01M15.5 16.5h.01" strokeWidth="2.4" /></>),
  flow: (<><circle cx="5" cy="6" r="2.2" /><circle cx="19" cy="6" r="2.2" /><circle cx="12" cy="18" r="2.2" /><path d="M7.2 6h9.6" /><path d="m6.2 8 4.6 8" /><path d="m17.8 8-4.6 8" /></>),
  target: (<><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="4.8" /><circle cx="12" cy="12" r="1.2" /></>),
  team: (<><circle cx="12" cy="7.5" r="3" /><circle cx="5" cy="10" r="2.2" /><circle cx="19" cy="10" r="2.2" /><path d="M7 20a5 5 0 0 1 10 0" /><path d="M1.8 18.5a3.6 3.6 0 0 1 4.6-3.4M22.2 18.5a3.6 3.6 0 0 0-4.6-3.4" /></>),
  sparkle: (<><path d="M12 3c.6 4.2 2.8 6.4 7 7-4.2.6-6.4 2.8-7 7-.6-4.2-2.8-6.4-7-7 4.2-.6 6.4-2.8 7-7Z" /><path d="M19 16.5c.25 1.6 1 2.3 2.5 2.5-1.5.25-2.25 1-2.5 2.5-.25-1.5-1-2.25-2.5-2.5 1.5-.2 2.25-.9 2.5-2.5Z" /></>),
  lifebuoy: (<><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="3.5" /><path d="m6 6 3.5 3.5M14.5 14.5 18 18M18 6l-3.5 3.5M9.5 14.5 6 18" /></>),
  flame: (<><path d="M12 21a6.5 6.5 0 0 0 6.5-6.5c0-4.6-4-6.6-4.6-11.5C10.6 5.4 9.5 8 9.8 10.3 8.6 9.6 8 8.4 8 7.4 6.6 9 5.5 11.3 5.5 14.5A6.5 6.5 0 0 0 12 21Z" /><path d="M12 21a2.8 2.8 0 0 1-2.8-2.8c0-1.9 1.7-2.8 2.2-4.7 1.7 1 3.4 2.6 3.4 4.7A2.8 2.8 0 0 1 12 21Z" /></>),
  truck: (<><path d="M2.5 6h11v10h-11z" /><path d="M13.5 9.5h4l3.5 3.5v3h-7.5" /><circle cx="6.5" cy="17.5" r="1.8" /><circle cx="17" cy="17.5" r="1.8" /></>),
  landmark: (<><path d="M3 9.5 12 4l9 5.5" /><path d="M5 10v7.5M9.7 10v7.5M14.3 10v7.5M19 10v7.5" /><path d="M3 20.5h18" /></>),
  cart: (<><path d="M2.5 3.5h2.6l2.4 11.5h10.8l2.2-8H6.3" /><circle cx="9.5" cy="19" r="1.5" /><circle cx="17" cy="19" r="1.5" /></>),
  grid: (<><rect x="3.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="3.5" y="13.5" width="7" height="7" rx="1.5" /><path d="M17 14v6M14 17h6" /></>),
  arrow: (<><path d="M4.5 12h15" /><path d="m13.5 6 6 6-6 6" /></>),
  external: (<><path d="M14 4h6v6" /><path d="M20 4 11 13" /><path d="M18 14v5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 4 19V7.5A1.5 1.5 0 0 1 5.5 6H10" /></>),
  mail: (<><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3.5 6.5 8.5 6.5 8.5-6.5" /></>),
  phone: (<><path d="M5 3.5h3.5l1.8 4.6-2.3 1.4a11 11 0 0 0 6.5 6.5l1.4-2.3 4.6 1.8V19A1.5 1.5 0 0 1 19 20.5C10.7 20.5 3.5 13.3 3.5 5A1.5 1.5 0 0 1 5 3.5Z" /></>),
  pin: (<><path d="M12 21s-7-6.1-7-11.5a7 7 0 0 1 14 0C19 14.9 12 21 12 21Z" /><circle cx="12" cy="9.5" r="2.5" /></>),
  menu: (<><path d="M4 7h16M4 12h16M4 17h16" /></>),
  close: (<><path d="M6 6l12 12M18 6 6 18" /></>),
  check: (<><path d="m4.5 12.5 4.5 4.5 10.5-10.5" /></>),
  building: (<><path d="M4 21V4.5L13 3v18" /><path d="M13 9h7v12" /><path d="M7.5 7.5h2M7.5 11h2M7.5 14.5h2M16 12.5h1.5M16 16h1.5" /><path d="M2.5 21h19" /></>),
  compass: (<><circle cx="12" cy="12" r="8.5" /><path d="m15.5 8.5-2 5-5 2 2-5 5-2Z" /></>),
};

export default function Icon({ name, size = 24, className }: { name: string; size?: number; className?: string }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {paths[name] ?? paths.grid}
    </svg>
  );
}
