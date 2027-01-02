const PATHS = {
  // a knocked-out face: crossed eyes and a frown
  loser: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM7.500 8.500l3 3m0-3-3 3M13.500 8.500l3 3m0-3-3 3M8 17q4-4 8 0',
  sound: 'M4 10v4h4l5 4V6L8 10zM17 9a4 4 0 0 1 0 6M19.500 6.500a8 8 0 0 1 0 11',
  mute: 'M4 10v4h4l5 4V6L8 10zM17 9.500l5 5M22 9.500l-5 5',
  cup: 'M6 8h12l-1.5 12h-9zM5 8h14M9 8l2-5h3',
  send: 'M20 4 3 11l7 3 3 7zM10 14l10-10',
  receipt: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6',
  check: 'M4 12.5 9.500 18 20 6.500',
  edit: 'M4 20h4L19 9l-4-4L4 16zM13.500 6.500l4 4',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',
  close: 'M6 6l12 12M18 6L6 18',
  next: 'M19 12H5m6-6-6 6 6 6',
  in: 'M12 20V4m-7 7 7-7 7 7',
  out: 'M12 4v16m-7-7 7 7 7-7',
  kickoff: 'M2 12h4M18 12h4M12 6a6 6 0 1 0 0 12 6 6 0 0 0 0-12M11.5 12h1',
  home: 'M3 5h18v14H3zM12 5v14M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6',
  players: 'M8 4l4 2 4-2 5 4-3 3-1-1v10H7V10l-1 1-3-3z',
  rooms: 'M7 8h10a5 5 0 0 1 4 8c-1 2-3 2-5-1H8c-2 3-4 3-5 1a5 5 0 0 1 4-8zM8 10.5v3M6.500 12h3M16 11v.01M18 13v.01',
  history: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l4 2',
  backup: 'M12 3v12m-5-5 5 5 5-5M4 20h16',
  settings: 'M4 7h9m4 0h3M4 17h3m4 0h9M15 5a2 2 0 1 0 0 4 2 2 0 0 0 0-4M9 15a2 2 0 1 0 0 4 2 2 0 0 0 0-4',
};

/** For the canvas, which draws the same shapes. */
export const iconPath = (name: IconName) => PATHS[name];

export type IconName = keyof typeof PATHS;

export const Icon = ({ name }: { name: IconName }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
    // the arrow is drawn for right-to-left reading
    className={name === 'next' ? 'ltr:-scale-x-100' : undefined}
  >
    <path d={PATHS[name]} />
  </svg>
);
