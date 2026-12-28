const paths = {
  book: "M4 5.5C6.5 4 9.5 4 12 6c2.5-2 5.5-2 8-.5V19c-2.5-1.3-5.5-1.3-8 .5-2.5-1.8-5.5-1.8-8-.5zM12 6v13.5",
  cards: "M8 4h10a2 2 0 0 1 2 2v11M6 8h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2z",
  pen: "M4 20l1-4.5L16.5 4a2 2 0 0 1 3 0l.5.5a2 2 0 0 1 0 3L8.5 19zM14 6.5l3.5 3.5",
  trophy: "M8 4h8v6a4 4 0 0 1-8 0zM8 6H4.5c0 3 1 4.5 3.8 5M16 6h3.5c0 3-1 4.5-3.8 5M12 14v4M8.5 20h7",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20c.8-3.5 3.8-5 7.5-5s6.7 1.5 7.5 5",
  sound: "M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11",
  back: "M14.5 5l-7 7 7 7", next: "M9.5 5l7 7-7 7", up: "M6 14.5l6-6 6 6", down: "M6 9.5l6 6 6-6",
  check: "M5 12.5l4.5 4.5L19 7.5", x: "M6.5 6.5l11 11M17.5 6.5l-11 11", plus: "M12 5v14M5 12h14",
  flame: "M12 3c.5 3.5 5.5 5.5 5.5 11a5.5 5.5 0 0 1-11 0c0-2.2 1-3.8 2.2-5 .3 1.5 1 2.3 1.8 2.5C10 8.5 10.5 5.5 12 3z",
  star: "M12 4l2.4 5 5.6.7-4.1 3.8 1.1 5.5-5-2.8L7 19l1.1-5.5L4 9.7 9.6 9z",
  mic: "M12 4a2.5 2.5 0 0 0-2.5 2.5v5a2.5 2.5 0 0 0 5 0v-5A2.5 2.5 0 0 0 12 4zM6.5 11.5a5.5 5.5 0 0 0 11 0M12 17v3",
  image: "M5 5h14v14H5zM5 16l4-4 3.5 3.5L15 13l4 4M9.5 9.5h.01", stop: "M8 8h8v8H8z",
  trash: "M5 7h14M9.5 7V4.5h5V7M7 7l.8 12.5h8.4L17 7", settings: "M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4", play: "M8 5.5l10 6.5-10 6.5z",
  expand: "M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5", shrink: "M4 9h5V4M20 9h-5V4M4 15h5v5M20 15h-5v5",
  lock: "M7 11h10v9H7zM9 11V8a3 3 0 0 1 6 0v3", share: "M12 15V4M8 7.5L12 4l4 3.5M6 12v8h12v-8",
  eye: "M3 12c2-4 5.5-6 9-6s7 2 9 6c-2 4-5.5 6-9 6s-7-2-9-6zM12 14.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
};
export type IconName = keyof typeof paths;

export function Icon({ name, size = 24 }: { name: IconName; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={paths[name]} />
    </svg>
  );
}

/** 窗棂: Xitoy derazasi panjarasi */
export function Lattice({ size = 210 }: { size?: number }) {
  return (
    <svg className="lattice" width={size} height={size} viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
      <path d="M2 2h96v96H2zM10 10h80v80H10zM2 26h24V2M74 2v24h24M98 74H74v24M26 98V74H2M26 10v16H10M90 26H74V10M74 90V74h16M10 74h16v16M34 10v24H10M66 10v24h24M66 90V66h24M34 90V66H10M34 34h32v32H34zM42 42h16v16H42zM50 10v24M50 66v24M10 50h24M66 50h24M50 34v8M50 58v8M34 50h8M58 50h8" />
    </svg>
  );
}
