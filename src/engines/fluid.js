
import { generatePalette } from "../utils/palettes";
import { generateComposition } from "../utils/composition";
import { seededRandom } from "../utils/random";

export function initFluidEngine(p, { weather, normalized, seed }) {
  let particles = [];
  let palette;

  const composition = generateComposition(seed, normalized);

  let rand = seededRandom(seed);

  function createParticles() {
    particles = [];

    // Reset random sequence for reproducible initialization
    rand = seededRandom(seed);

    const baseCount = 500 + normalized.humidity * 500;
    const count = Math.floor(baseCount * composition.density);

    for (let i = 0; i < count; i++) {
      particles.push({
        x: rand() * p.width,
        y: rand() * p.height,
        life: rand() * 100,
        size: (1 + rand() * 2) * composition.scale,
        colorIndex: Math.floor(rand() * palette.colors.length)
      });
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
    p.noiseSeed(seed);

    palette = generatePalette(seed, normalized);

    createParticles();
  };

  p.draw = () => {
    p.background(225, 45, 5, 12);

    const speed =
      (0.7 + normalized.windSpeed * 4) * composition.movement;

    const turbulence =
      (1 + normalized.precipitation * 4) * composition.amplitude;

    for (const particle of particles) {
      const n = p.noise(
        particle.x * 0.002,
        particle.y * 0.002,
        p.frameCount * 0.003
      );

      const angle = n * p.TWO_PI * turbulence;

      const oldX = particle.x;
      const oldY = particle.y;

      particle.x += Math.cos(angle) * speed;
      particle.y += Math.sin(angle) * speed;

      const hex = palette.colors[particle.colorIndex];
      const color = p.color(hex);

      p.stroke(
        p.hue(color),
        p.saturation(color),
        p.brightness(color),
        35
      );

      p.strokeWeight(particle.size);

      p.line(oldX, oldY, particle.x, particle.y);

      particle.life++;

      if (
        particle.x < 0 || particle.x > p.width ||
        particle.y < 0 || particle.y > p.height ||
        particle.life > 600
      ) {
        particle.x = rand() * p.width;
        particle.y = rand() * p.height;
        particle.life = 0;
      }
    }
  };

  p.windowResized = () => {
    const container = p._container;
    if (!container) return;

    p.resizeCanvas(
      container.clientWidth,
      container.clientHeight
    );

    createParticles();
  };
}
