export function Logo({ size }: { size: number }) {
  return (
    <svg viewBox="0 0 28 28" width={size} height={size} aria-hidden="true">
      <path fill="#182332" d="M1 4h10l3 3h13v4H1zM1 13h26l-4 11H1z" />
      <path fill="#617caa" d="M1 13h6L3 24H1z" />
    </svg>
  );
}

const icons = {
  folder: "M3 6a1 1 0 0 1 1-1h6l2 2h8a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1zM3 10h18",
  invite: "M15 20a6 6 0 0 0-12 0M13 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M16 11h6m-3-3v6",
  upload: "M12 15V3m-5 5 5-5 5 5M4 14v5a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-5",
  back: "M20 12H4m7-7-7 7 7 7",
  book: "M12 6c-3-2-6-2-10-1v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1v14",
  flow: "M4 3h6v6H4zM14 15h6v6h-6zM7 9v6a3 3 0 0 0 3 3h4",
  clock: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2",
  filter: "M3 5h18l-7 8v5l-4 2v-7z",
  link: "M9 15l6-6m-5-2 2-2a5 5 0 0 1 7 7l-2 2m-3 3-2 2a5 5 0 0 1-7-7l2-2",
  play: "M6 4v16l13-8z",
  restart: "M3 4v6h6M3 10a9 9 0 1 1 2 8",
  code: "M7 7l-5 5 5 5m10-10 5 5-5 5M14 4l-4 16",
  check: "M4 12l5 5L20 6",
  mail: "M3 5h18v14H3zM3 6l9 7 9-7",
  copy: "M9 9h11v12H9zM5 16H3V3h11v2",
};
export function Icon({ name, size = 16 }: { name: keyof typeof icons; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={icons[name]} />
    </svg>
  );
}
