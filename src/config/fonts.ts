import { Anek_Bangla, Tiro_Bangla } from "next/font/google";

/**
 * UI face for both scripts. Anek is one superfamily drawn for Bangla and Latin together,
 * so both languages share weight and rhythm. Its width axis is used for the big condensed numerals.
 */
export const fontUi = Anek_Bangla({
  subsets: ["bengali", "latin"],
  weight: "variable",
  axes: ["wdth"],
  variable: "--font-anek",
  display: "swap",
});

/** The "phrase you are learning" voice: a calm serif with matching Bangla. */
export const fontPhrase = Tiro_Bangla({
  subsets: ["bengali", "latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-tiro",
  display: "swap",
});

export const fontVariables = `${fontUi.variable} ${fontPhrase.variable}`;
