type MaskMarkProps = {
  className?: string;
  /** draw the ink tile behind the mask (default) or the bare mask glyph */
  tile?: boolean;
  title?: string;
};

/** Brand mark: the angular half-face mask with two vermilion eye slits. */
export function MaskMark({ className = "size-8", tile = true, title }: MaskMarkProps) {
  return (
    <svg
      viewBox="0 0 44 44"
      className={className}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {tile && <rect x="1" y="1" width="42" height="42" rx="12" fill="#0d0e11" />}
      <path
        d={tile ? "M12 12.5 H32 L33.7 20.4 L29.2 27.2 L22 33 L14.8 27.2 L10.3 20.4 Z" : "M7 6.5 H37 L39.4 17.6 L33.4 27.1 L22 35.5 L10.6 27.1 L4.6 17.6 Z"}
        fill={tile ? "#f1eee7" : "#0d0e11"}
      />
      <path
        d={tile ? "M14.6 19.6 L18.8 21.3 L21.1 20.2 M29.4 19.6 L25.2 21.3 L22.9 20.2" : "M11.4 17 L17.4 19.7 L20.9 18 M32.6 17 L26.6 19.7 L23.1 18"}
        stroke="#ff4a1c"
        strokeWidth={tile ? "2.5" : "3.4"}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {tile && <circle cx="22" cy="25.2" r="1.5" fill="#ff4a1c" />}
    </svg>
  );
}
