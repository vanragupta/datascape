
import { useEffect, useRef } from "react";
import p5 from "p5";

import { initParticleEngine } from "../engines/particles";
import { initFluidEngine } from "../engines/fluid";
import { initGeometryEngine } from "../engines/geometry";
import { initTopologyEngine } from "../engines/topology";

const engines = [
  {
    name: "PARTICLE FIELD",
    init: initParticleEngine
  },
  {
    name: "FLUID DYNAMICS",
    init: initFluidEngine
  },
  {
    name: "GEOMETRIC FORMS",
    init: initGeometryEngine
  },
  {
    name: "TOPOGRAPHIC ART",
    init: initTopologyEngine
  }
];

export function getEngineName(index) {
  return engines[index]?.name || engines[0].name;
}

export default function ArtCanvas({
  weather,
  normalized,
  seed,
  engineIndex
}) {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;

    if (!weather || !normalized || !container) return;

    const selectedEngine = engines[engineIndex] || engines[0];

    // Create the selected generative engine
    const sketch = (p) => {
      p._container = container;

      selectedEngine.init(p, {
        weather,
        normalized,
        seed
      });
    };

    const instance = new p5(sketch, container);

    // Remove previous canvas when switching engines
    return () => {
      instance.remove();
    };

  }, [weather, normalized, seed, engineIndex]);

  return (
    <div
      ref={containerRef}
      className="art-canvas"
    />
  );
}
