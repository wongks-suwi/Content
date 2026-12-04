import {loadFont} from "@remotion/fonts";
import {staticFile} from "remotion";

const THAI = "U+02D7,U+0303,U+0331,U+0E01-0E5B,U+200C-200D,U+25CC";
const LATIN = "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD";

export const FONT = "Kanit";
for (const w of ["400", "600"]) {
  loadFont({family: FONT, url: staticFile(`fonts/kanit-thai-${w}-normal.woff2`), weight: w, unicodeRange: THAI});
  loadFont({family: FONT, url: staticFile(`fonts/kanit-latin-${w}-normal.woff2`), weight: w, unicodeRange: LATIN});
}
