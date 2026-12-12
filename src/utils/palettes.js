
import { seededRandom } from "./random";

const PALETTES = [
  {
    name: "OCEANIC",
    colors: ["#071E33", "#145374", "#5588A3", "#A9D6E5", "#EAF6F6"]
  },
  {
    name: "EMBER",
    colors: ["#24120F", "#7C3025", "#C45B38", "#E9A66B", "#F4D6A0"]
  },
  {
    name: "BOTANICAL",
    colors: ["#14251D", "#315B45", "#668F68", "#B5C99A", "#E6E8C8"]
  },
  {
    name: "DUSK",
    colors: ["#19152E", "#45346B", "#765A9E", "#C18EBB", "#F0C6C6"]
  },
  {
    name: "MONOCHROME",
    colors: ["#101010", "#353535", "#777777", "#BBBBBB", "#F0F0F0"]
  },
  {
    name: "EARTH",
    colors: ["#30251D", "#73563E", "#A47B52", "#D2AD7C", "#F0DFC0"]
  }
];

export function generatePalette(seed, normalized) {
  const random = seededRandom(seed);

  const temperature = normalized.temperature;
  const humidity = normalized.humidity;
  const cloudCover = normalized.cloudCover;

  let paletteIndex;

  if (temperature > 0.7 && humidity < 0.5) {
    paletteIndex = 1;
  } else if (humidity > 0.7) {
    paletteIndex = 0;
  } else if (cloudCover > 0.7) {
    paletteIndex = 3;
  } else {
    paletteIndex = Math.floor(random() * PALETTES.length);
  }

  // Seed-based variation while retaining weather influence
  if (random() > 0.65) {
    paletteIndex = Math.floor(random() * PALETTES.length);
  }

  const selected = PALETTES[paletteIndex];

  return {
    name: selected.name,
    colors: [...selected.colors]
  };
}
