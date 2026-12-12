
import { generatePalette } from "../utils/palettes";
import { generateComposition } from "../utils/composition";
import { seededRandom } from "../utils/random";

export function initGeometryEngine(p, { weather, normalized, seed }) {
  let shapes = [];
  let palette;

  const composition = generateComposition(seed, normalized);

  let rand = seededRandom(seed);

  // Generate geometric shapes
  function createShapes() {
    shapes = [];

    // Reset random sequence for reproducible initialization
    rand = seededRandom(seed);

    const baseCount = 35 + normalized.humidity * 65;

    const count = Math.floor(
      baseCount * composition.density
    );

    for (let i = 0; i < count; i++) {
      shapes.push({
        x: rand() * p.width,
        y: rand() * p.height,

        radius:
          (10 + rand() * 90) * composition.scale,

        sides: Math.floor(
          3 + rand() * 7 * composition.complexity
        ),

        rotation: rand() * p.TWO_PI * composition.rotation,

        speed:
          (0.001 + rand() * 0.01) * composition.movement,

        colorIndex: Math.floor(
          rand() * palette.colors.length
        )
      });
    }
  }

  p.setup = () => {
    p.frameRate(30);
    p.pixelDensity(1);

    p.createCanvas(
      p._container.clientWidth,
      p._container.clientHeight
    );

    p.colorMode(p.HSB, 360, 100, 100, 100);

    palette = generatePalette(seed, normalized);

    createShapes();
  };

  p.draw = () => {
    p.background(250, 20, 5, 100);

    const complexity =
      normalized.cloudCover * composition.complexity;

    for (const shape of shapes) {
      shape.rotation +=
        shape.speed * (1 + normalized.windSpeed);

      p.push();

      p.translate(shape.x, shape.y);
      p.rotate(shape.rotation);

      p.noFill();

      const hex = palette.colors[shape.colorIndex];
      const color = p.color(hex);

      p.stroke(
        p.hue(color),
        p.saturation(color),
        p.brightness(color),
        65
      );

      p.strokeWeight(1);
      p.beginShape();

      for (let i = 0; i < shape.sides; i++) {
        const angle =
          (p.TWO_PI * i) / shape.sides;

        const radius =
          shape.radius * (1 + complexity * 0.4);

        p.vertex(
          Math.cos(angle) * radius,
          Math.sin(angle) * radius
        );
      }

      p.endShape(p.CLOSE);
      p.pop();
    }
  };

  p.windowResized = () => {
    p.resizeCanvas(
      p._container.clientWidth,
      p._container.clientHeight
    );

    createShapes();
  };
}
