
import { seededRandom } from "./random";

export function generateComposition(seed, normalized) {
  const rand = seededRandom(seed);

  return {
    // Overall visual density
    density: 0.75 + rand() * 0.5,

    // Size variation
    scale: 0.75 + rand() * 0.5,

    // Movement variation
    movement: 0.7 + rand() * 0.6,

    // Shape and pattern complexity
    complexity: 0.75 + rand() * 0.5,

    // Rotation variation
    rotation: 0.5 + rand() * 1.5,

    // Weather-responsive visual amplitude
    amplitude: 0.7 + normalized.windSpeed * 0.6 + rand() * 0.4,

    // Weather-responsive density influence
    weatherDensity: 0.8 + normalized.humidity * 0.4
  };
}
