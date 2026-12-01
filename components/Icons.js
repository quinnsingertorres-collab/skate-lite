// Simple original icons (24x24, currentColor).
const I = ({ children, size = 16, ...p }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>
    {children}
  </svg>
);

export const LadderIcon = (p) => (
  <I {...p}>
    <path d="M7 3v18M17 3v18" strokeWidth="3" />
    <circle cx="7" cy="8" r="1.2" fill="currentColor" stroke="none" />
    <circle cx="17" cy="16" r="1.2" fill="currentColor" stroke="none" />
  </I>
);
export const MapIcon = (p) => (
  <I {...p}>
    <path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z" />
    <path d="M9 4v14M15 6v14" />
  </I>
);
export const RefreshIcon = (p) => (
  <I {...p}>
    <path d="M20 12a8 8 0 1 1-2.34-5.66" />
    <path d="M20 4v5h-5" />
  </I>
);
export const ReverseIcon = (p) => (
  <I {...p}>
    <path d="M7 20V4M3 8l4-4 4 4" />
    <path d="M17 4v16M13 16l4 4 4-4" />
  </I>
);
export const CloseIcon = (p) => (
  <I {...p}>
    <path d="M6 6l12 12M18 6L6 18" />
  </I>
);
export const ChevronsLeft = (p) => (
  <I {...p}>
    <path d="M11 17l-5-5 5-5M18 17l-5-5 5-5" />
  </I>
);
export const ChevronsRight = (p) => (
  <I {...p}>
    <path d="M13 7l5 5-5 5M6 7l5 5-5 5" />
  </I>
);
export const ChevronLeft = (p) => (
  <I {...p}>
    <path d="M15 18l-6-6 6-6" />
  </I>
);
export const ChevronRight = (p) => (
  <I {...p}>
    <path d="M9 18l6-6-6-6" />
  </I>
);
export const SearchIcon = (p) => (
  <I {...p}>
    <circle cx="10.5" cy="10.5" r="6.5" />
    <path d="M20 20l-4.8-4.8" />
  </I>
);
export const InfoIcon = (p) => (
  <I {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 11v6M12 7.5v.5" />
  </I>
);
export const SaveIcon = (p) => (
  <I {...p}>
    <path d="M5 3h11l3 3v15H5z" />
    <path d="M8 3v5h7V3M8 21v-6h8v6" />
  </I>
);
export const PlusIcon = (p) => (
  <I {...p}>
    <path d="M12 5v14M5 12h14" />
  </I>
);
export const KebabIcon = (p) => (
  <I {...p}>
    <circle cx="12" cy="5" r="1.4" fill="currentColor" stroke="none" />
    <circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" />
    <circle cx="12" cy="19" r="1.4" fill="currentColor" stroke="none" />
  </I>
);
export const RidersIcon = (p) => (
  <I {...p}>
    <path d="M5 20v-8M10 20V8M15 20v-5M20 20V4" strokeWidth="2.5" />
  </I>
);
export const ClockIcon = (p) => (
  <I {...p}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 7.5V12l3 2" />
  </I>
);
export const PencilIcon = (p) => (
  <I {...p}>
    <path d="M4 20l4-1L19 8l-3-3L5 16z" />
    <path d="M14 7l3 3" />
  </I>
);
export const MenuIcon = (p) => (
  <I {...p}>
    <path d="M4 7h16M4 12h16M4 17h16" />
  </I>
);
export const MapSearchIcon = (p) => (
  <I {...p}>
    <path d="M9.5 18.5L3 20.5V6l6.5-2 6 2L21 4.2V10" />
    <path d="M9.5 4v14.5M15.5 6v4" />
    <circle cx="16.5" cy="15.5" r="3" />
    <path d="M18.7 17.7L21 20" />
  </I>
);
export const DirectionsIcon = (p) => (
  <I {...p}>
    <path d="M12 2.8L21.2 12 12 21.2 2.8 12z" />
    <path d="M9 14v-2.5a1.5 1.5 0 0 1 1.5-1.5H15M13 8l2 2-2 2" />
  </I>
);
export const LocateIcon = (p) => (
  <I {...p}>
    <path d="M20.5 3.5L3.5 10.5l7 3 3 7z" />
  </I>
);
export const GearIcon = (p) => (
  <I {...p}>
    <circle cx="12" cy="12" r="3" />
    <path d="M12 2.5v2.6M12 18.9v2.6M4.6 4.6l1.9 1.9M17.5 17.5l1.9 1.9M2.5 12h2.6M18.9 12h2.6M4.6 19.4l1.9-1.9M17.5 6.5l1.9-1.9" />
  </I>
);
export const SwingIcon = (p) => (
  <I {...p}>
    <path d="M4 8h13l-3-3" />
    <path d="M20 16H7l3 3" />
  </I>
);
export const ShuttleIcon = (p) => (
  <I {...p}>
    <rect x="5" y="3" width="14" height="14" rx="3" />
    <path d="M5 10h14M8 17v3M16 17v3" />
    <circle cx="8.5" cy="13.5" r=".8" fill="currentColor" stroke="none" />
    <circle cx="15.5" cy="13.5" r=".8" fill="currentColor" stroke="none" />
  </I>
);
export const DetourIcon = (p) => (
  <I {...p}>
    <path d="M4 20V14a4 4 0 0 1 4-4h9" />
    <path d="M14 6l4 4-4 4" />
    <path d="M4 4v3" strokeDasharray="1.5 2.5" />
  </I>
);
export const WarnIcon = (p) => (
  <I {...p}>
    <path d="M12 3 2 20h20Z" fill="currentColor" stroke="none" />
    <path d="M12 9v5" stroke="var(--warn-mark, #fff)" />
    <circle cx="12" cy="17" r="1" fill="var(--warn-mark, #fff)" stroke="none" />
  </I>
);
