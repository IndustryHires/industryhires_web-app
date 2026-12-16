import { Anek_Latin } from "next/font/google";

/** Shift Board typeface. The width axis gives condensed headlines and normal body text from one file. */
const anek = Anek_Latin({
  variable: "--font-anek",
  subsets: ["latin"],
  axes: ["wdth"],
  display: "swap",
});

/**
 * Turns on the Shift Board design (see DESIGN.md) for an element and its children.
 * Menus and panels that render in a portal sit outside the public layout, so they need this class too.
 */
export const boardClass = `${anek.variable} board`;
