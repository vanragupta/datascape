
import { generatePalette } from "../utils/palettes";
import { generateComposition } from "../utils/composition";

export function initTopologyEngine(p, { weather, normalized, seed }) {
  let offset = 0;
  let lines = [];
  let palette;

  const composition = generateComposition(seed, normalized);

  function generateLines() {
    lines = [];
    offset = 0;

    // Reset noise generation for reproducibility
    p.noiseSeed(seed);

    const spacing = Math.max(
      10,
      Math.floor(16 / composition.density)
    );

    const scale =
      (0.008 + normalized.humidity * 0.008) *
      composition.scale;

    const complexity =
      (2 + normalized.cloudCover * 4) *
      composition.complexity;

    for (let y = 0; y < p.height; y += spacing) {
      const points = [];

      for (let x = 0; x < p.width; x += 7) {
        const n = p.noise(
          x * scale,
          y * scale,
          seed * 0.00001
        );

        const displacement =
          (n - 0.5) * 65 * complexity;

        points.push({
          x,
          y: y + displacement
        });
      }

      lines.push(points);
    }
  }

  p.setup = () => {
    p.frameRate(30);

    p.createCanvas(
      p._container.clientWidth,
      p._container.clientHeight
    );

    p.pixelDensity(1);
    p.colorMode(p.HSB, 360, 100, 100, 100);

    palette = generatePalette(seed, normalized);

    generateLines();
  };

  p.draw = () => {
    p.background(225, 35, 5);

    p.noFill();
    p.strokeWeight(1);

    for (let i = 0; i < lines.length; i++) {
      const points = lines[i];

      const colorIndex = i % palette.colors.length;
      const color = p.color(palette.colors[colorIndex]);

      p.stroke(
        p.hue(color),
        p.saturation(color),
        p.brightness(color),
        65
      );

      p.beginShape();

      for (const point of points) {
        const wave = Math.sin(
          point.x * 0.008 +
          offset * composition.movement +
          i * 0.05
        ) * normalized.windSpeed *
          12 * composition.amplitude;

        p.vertex(
          point.x,
          point.y + wave
        );
      }

      p.endShape();
    }

    offset += 0.008 * composition.movement;
  };

  p.windowResized = () => {
    const container = p._container;
    if (!container) return;

    p.resizeCanvas(
      container.clientWidth,
      container.clientHeight
    );

    generateLines();
  };
}
