
export function generateSeed() {
  return Math.floor(Math.random() * 2147483646) + 1;
}

export function seededRandom(seed) {
  let state = Math.abs(Math.floor(Number(seed) || 1)) % 2147483647;

  if (state === 0) state = 1;

  return function () {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}
