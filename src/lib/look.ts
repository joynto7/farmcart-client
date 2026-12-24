const base =
  "inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold disabled:pointer-events-none disabled:opacity-50";

/**
 * Every button of the site has one of these styles: 44px high, 15px text and
 * the same corners. The "row" styles are narrower, for tables.
 */
export const look = {
  primary: `${base} bg-forest px-4 text-white hover:bg-primary`,
  outline: `${base} border border-line bg-card px-4 hover:bg-muted`,
  rowPrimary: `${base} bg-forest px-3 text-white hover:bg-primary`,
  rowOutline: `${base} border border-line bg-card px-3 hover:bg-muted`,
  rowDanger: `${base} px-3 text-danger hover:bg-blush`,
};

/** Text fields and lists have one style too. */
export const field =
  "h-11 min-w-0 rounded-lg border-[1.5px] border-input bg-background px-3 text-sm";

/** The box around a part of a page, and its title. */
export const card = "rounded-2xl border bg-card p-5";
export const cardTitle = "flex items-center gap-2.5 text-lg font-bold";
export const textLink =
  "inline-flex min-h-11 items-center gap-1.5 font-semibold text-primary hover:underline";

/** A cell of a table. */
export const cell = "border-t px-3 py-2.5 text-left align-middle";
