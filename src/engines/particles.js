
import { generatePalette } from "../utils/palettes";
import { generateComposition } from "../utils/composition";
import { seededRandom } from "../utils/random";

export function initParticleEngine(p, { weather, normalized, seed }) {
  let particles = [];
  let palette;

  const composition = generateComposition(seed, normalized);

  let rand = seededRandom(seed);

  function createParticles() {
    particles = [];

    // Reset random sequence for reproducible initialization
    rand = seededRandom(seed);

    const baseCount = 500 + normalized.humidity * 700;

    const count = Math.floor(
      baseCount * composition.density
    );

    for (let i = 0; i < count; i++) {
      particles.push({
        x: rand() * p.width,
        y: rand() * p.height,
        size: (0.5 + rand() * 2) * composition.scale,
        offset: rand() * 1000,
        colorIndex: Math.floor(rand() * palette.colors.length)
      });
    }
  }

  p.setup = () => {
    p.createCanvas(
      p._container.clientWidth,
      p._container.clientHeight
    );

    p.pixelDensity(1);
    p.colorMode(p.HSB, 360, 100, 100, 100);
    p.frameRate(30);

    p.noiseSeed(seed);
    p.randomSeed(seed);

    palette = generatePalette(seed, normalized);

    createParticles();
  };

  p.draw = () => {
    p.background(230, 35, 5, 13);

    const wind = weather.windSpeed;
    const rain = normalized.precipitation;

    const speed =
      (0.4 + wind * 0.035) * composition.movement;

    const turbulence =
      (0.5 + rain * 2.5) * composition.amplitude;

    p.noFill();

    for (const particle of particles) {
      const noiseValue = p.noise(
        particle.x * 0.0025,
        particle.y * 0.0025,
        p.frameCount * 0.002
      );

      const angle =
        noiseValue * p.TWO_PI * 3 * turbulence;

      const oldX = particle.x;
      const oldY = particle.y;

      particle.x += Math.cos(angle) * speed;
      particle.y += Math.sin(angle) * speed;

      const hex = palette.colors[particle.colorIndex];
      const color = p.color(hex);

      const hue = p.hue(color);
      const saturation = p.saturation(color);
      const brightness = p.brightness(color);

      const colorVariation = p.sin(
        particle.offset + p.frameCount * 0.003
      ) * 5;

      p.stroke(
        (hue + colorVariation + 360) % 360,
        saturation,
        brightness,
        48
      );

      p.strokeWeight(particle.size);

      p.line(oldX, oldY, particle.x, particle.y);

      if (
        particle.x < 0 ||
        particle.x > p.width ||
        particle.y < 0 ||
        particle.y > p.height
      ) {
        particle.x = rand() * p.width;
        particle.y = rand() * p.height;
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
