
import { useRef, useState } from "react";

import {
  getWeather,
  getUserLocation
} from "./services/weather";

import { normalizeWeather } from "./utils/normalize";
import { generateSeed } from "./utils/random";
import { saveArtwork } from "./utils/gallery";
import { publishArtwork } from "./services/publishing";

import ArtCanvas, {
  getEngineName
} from "./components/ArtCanvas";

import Gallery from "./components/Gallery";

import "./App.css";

import PublicArtwork from "./components/PublicArtwork";

function GeneratorApp() {
  const [weather, setWeather] = useState(null);
  const [normalized, setNormalized] = useState(null);

  const [seed, setSeed] = useState(generateSeed());
  const [seedInput, setSeedInput] = useState("");
  const [seedError, setSeedError] = useState("");

  const [engineIndex, setEngineIndex] = useState(0);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [publishedUrl, setPublishedUrl] = useState("");
  const [showGallery, setShowGallery] = useState(false);

  const [error, setError] = useState("");

  const recentSeeds = useRef([]);
  const artworkRef = useRef(null);

  const engineNames = [
    "PARTICLE FIELD",
    "FLUID DYNAMICS",
    "GEOMETRIC FORMS",
    "TOPOGRAPHIC ART"
  ];

  // Generate a seed not used in the last 50 discoveries
  function getUniqueSeed() {
    let nextSeed;

    do {
      nextSeed = generateSeed();
    } while (recentSeeds.current.includes(nextSeed));

    recentSeeds.current.push(nextSeed);

    if (recentSeeds.current.length > 50) {
      recentSeeds.current.shift();
    }

    return nextSeed;
  }

  // Fetch live weather and generate artwork
  async function loadWeather() {
    setLoading(true);
    setError("");
    setSeedError("");

    try {
      const location = await getUserLocation();

      const data = await getWeather(
        location.latitude,
        location.longitude
      );

      const nextSeed = getUniqueSeed();

      setPublishedUrl("");
      setWeather(data);
      setNormalized(normalizeWeather(data));
      setSeed(nextSeed);
      setSeedInput(String(nextSeed));

      setEngineIndex(Math.floor(Math.random() * 4));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // Discover another artwork
  function discover() {
    const availableEngines = [0, 1, 2, 3].filter(
      index => index !== engineIndex
    );

    const nextIndex = availableEngines[
      Math.floor(Math.random() * availableEngines.length)
    ];

    const nextSeed = getUniqueSeed();

    setPublishedUrl("");
    setEngineIndex(nextIndex);
    setSeed(nextSeed);
    setSeedInput(String(nextSeed));
    setSeedError("");
    setError("");
  }

  // Regenerate artwork using a manually entered seed
  function regenerateFromSeed() {
    const parsedSeed = Number(seedInput.trim());

    if (
      !Number.isSafeInteger(parsedSeed) ||
      parsedSeed < 1 ||
      parsedSeed > 2147483646
    ) {
      setSeedError(
        "Enter a whole number between 1 and 2147483646."
      );

      return;
    }

    setPublishedUrl("");
    setSeed(parsedSeed);
    setSeedError("");

    if (!recentSeeds.current.includes(parsedSeed)) {
      recentSeeds.current.push(parsedSeed);

      if (recentSeeds.current.length > 50) {
        recentSeeds.current.shift();
      }
    }
  }

  // Download current artwork as PNG
  function downloadArtwork() {
    const canvas = artworkRef.current?.querySelector("canvas");

    if (!canvas) {
      setError("Artwork canvas not found. Generate an artwork first.");
      return;
    }

    try {
      const imageURL = canvas.toDataURL("image/png");
      const link = document.createElement("a");

      const engineName = getEngineName(engineIndex)
        .toLowerCase()
        .replace(/\s+/g, "-");

      link.href = imageURL;
      link.download = `datascape-${engineName}-${seed}.png`;

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setError("");
    } catch (err) {
      console.error("PNG export failed:", err);
      setError("Unable to export artwork. Please try again.");
    }
  }

  // Save current artwork to IndexedDB Gallery
  async function saveCurrentArtwork() {
    const canvas = artworkRef.current?.querySelector("canvas");

    if (!canvas) {
      setError("Generate an artwork before saving it.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const imageBlob = await new Promise((resolve, reject) => {
        canvas.toBlob((blob) => {
          if (blob) {
            resolve(blob);
          } else {
            reject(new Error("Canvas image could not be created."));
          }
        }, "image/png");
      });

      await saveArtwork({
        image: imageBlob,
        engine: getEngineName(engineIndex),
        seed,
        weather: { ...weather }
      });

      alert("Artwork saved to your gallery!");
    } catch (err) {
      console.error("Gallery save failed:", err);
      setError("Unable to save artwork. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  // Publish current artwork to Appwrite
  async function publishCurrentArtwork() {
    const canvas = artworkRef.current?.querySelector("canvas");

    if (!canvas || !weather) {
      setError("Generate an artwork before publishing it.");
      return;
    }

    setPublishing(true);
    setError("");
    setPublishedUrl("");

    try {
      const imageBase64 = canvas.toDataURL("image/png");

      const result = await publishArtwork({
        imageBase64,
        engine: getEngineName(engineIndex),
        seed,
        weather,
      });

      setPublishedUrl(result.shareUrl);
    } catch (err) {
      console.error("Artwork publishing failed:", err);
      setError(err.message || "Unable to publish artwork. Please try again.");
    } finally {
      setPublishing(false);
    }
  }

  async function copyPublishedUrl() {
    try {
      await navigator.clipboard.writeText(publishedUrl);
      alert("Artwork link copied to clipboard!");
    } catch (err) {
      setError("Unable to copy the link. Please copy it manually.");
    }
  }

  // Share current artwork
  async function shareArtwork() {
    const canvas = artworkRef.current?.querySelector("canvas");

    if (!canvas) {
      setError("Generate an artwork before sharing it.");
      return;
    }

    setSharing(true);
    setError("");

    try {
      const blob = await new Promise((resolve, reject) => {
        canvas.toBlob((result) => {
          if (result) {
            resolve(result);
          } else {
            reject(new Error("Unable to create artwork image."));
          }
        }, "image/png");
      });

      const engineName = getEngineName(engineIndex)
        .toLowerCase()
        .replace(/\s+/g, "-");

      const file = new File(
        [blob],
        `datascape-${engineName}-${seed}.png`,
        { type: "image/png" }
      );

      if (
        navigator.share &&
        navigator.canShare &&
        navigator.canShare({ files: [file] })
      ) {
        await navigator.share({
          title: "My DATASCAPE Artwork",
          text: `Created with ${getEngineName(engineIndex)}. Seed: ${seed}.`,
          files: [file]
        });
      } else {
        const imageURL = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = imageURL;
        link.download = file.name;

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        URL.revokeObjectURL(imageURL);

        alert(
          "Image sharing is not supported in this browser. Artwork downloaded instead."
        );
      }
    } catch (err) {
      if (err.name !== "AbortError") {
        console.error("Artwork sharing failed:", err);
        setError("Unable to share artwork. Please try again.");
      }
    } finally {
      setSharing(false);
    }
  }

  // Recreate an artwork from the Gallery
  function reproduceArtwork(artwork) {
    try {
      const originalEngineIndex = engineNames.indexOf(
        artwork.engine
      );

      if (originalEngineIndex === -1) {
        setError("The original artwork engine could not be identified.");
        setShowGallery(false);
        return;
      }

      if (!artwork.weather || !artwork.image) {
        setError("The saved artwork is missing required data.");
        setShowGallery(false);
        return;
      }

      setPublishedUrl("");
      setWeather(artwork.weather);
      setNormalized(normalizeWeather(artwork.weather));

      setSeed(artwork.seed);
      setSeedInput(String(artwork.seed));

      setEngineIndex(originalEngineIndex);

      setSeedError("");
      setError("");

      setShowGallery(false);
    } catch (err) {
      console.error("Artwork reproduction failed:", err);
      setError("Unable to recreate this artwork.");
      setShowGallery(false);
    }
  }

  // Open Gallery
  function openGallery() {
    setShowGallery(true);
    setError("");
  }

  // Return to artwork generator
  function closeGallery() {
    setShowGallery(false);
  }

  // Display Gallery
  if (showGallery) {
    return (
      <Gallery
        onBack={closeGallery}
        onReproduce={reproduceArtwork}
      />
    );
  }

  return (
    <main className="app">

      {/* HEADER */}
      <header className="header">
        <div className="brand">
          <span className="brand-icon">✳</span>
          <span>DATASCAPE</span>
        </div>

        <span className="header-label">
          REALITY, REIMAGINED.
        </span>

        <div className="header-actions">
          <button
            className="weather-button"
            onClick={openGallery}
          >
            ♡ GALLERY
          </button>

          <button
            className="weather-button"
            onClick={loadWeather}
            disabled={loading}
          >
            {loading ? "FETCHING..." : "↗ USE MY WEATHER"}
          </button>
        </div>
      </header>

      {/* INTRODUCTION */}
      <section className="intro">
        <div>
          <p className="eyebrow">
            GENERATIVE ART / EXPERIMENT 001
          </p>

          <h1>
            Art from<br />the atmosphere.
          </h1>

          <p className="subtitle">
            Real-world weather. Mathematical imagination.
            An infinite collection of unique compositions.
          </p>
        </div>

        <div className="intro-side">
          <span>LIVE DATA ENGINE</span>

          <span className="live-indicator">
            <i />
            {weather ? "CONNECTED" : "AWAITING DATA"}
          </span>
        </div>
      </section>

      {error && (
        <p className="error">{error}</p>
      )}

      {/* EMPTY STATE */}
      {!weather && (
        <section className="empty-state">
          <div className="empty-symbol">✳</div>

          <h2>Every atmosphere has a story.</h2>

          <p>
            Connect your local weather to generate
            your first original composition.
          </p>

          <button
            className="discover-button"
            onClick={loadWeather}
            disabled={loading}
          >
            {loading
              ? "CONNECTING..."
              : "GENERATE MY FIRST ARTWORK ↗"}
          </button>
        </section>
      )}

      {/* ARTWORK */}
      {weather && normalized && (
        <>
          <section className="artwork-section">

            <div className="artwork-top">
              <span>
                01 / {getEngineName(engineIndex)}
              </span>

              <span>
                SEED: {seed}
              </span>
            </div>

            <div className="canvas-wrapper" ref={artworkRef}>
              <ArtCanvas
                key={`${engineIndex}-${seed}`}
                weather={weather}
                normalized={normalized}
                seed={seed}
                engineIndex={engineIndex}
              />

              <div className="canvas-overlay">
                <span>
                  DATASCAPE / ORIGINAL COMPOSITION
                </span>

                <span>
                  WEATHER-DRIVEN GENERATION
                </span>
              </div>
            </div>

            <div className="artwork-controls">
              <div>
                <span className="eyebrow">
                  YOUR ATMOSPHERE
                </span>

                <h2>
                  One world. Infinite interpretations.
                </h2>
              </div>

              <div className="artwork-actions">

                <button
                  className="discover-button"
                  onClick={discover}
                >
                  ↻ DISCOVER ANOTHER
                </button>

                <button
                  className="discover-button"
                  onClick={downloadArtwork}
                >
                  ↓ DOWNLOAD PNG
                </button>

                <button
                  className="discover-button"
                  onClick={saveCurrentArtwork}
                  disabled={saving}
                >
                  {saving ? "SAVING..." : "♡ SAVE TO GALLERY"}
                </button>

                <button
                  className="discover-button"
                  onClick={shareArtwork}
                  disabled={sharing}
                >
                  {sharing ? "SHARING..." : "↗ SHARE ARTWORK"}
                </button>

                <button
                  className="discover-button"
                  onClick={publishCurrentArtwork}
                  disabled={publishing}
                >
                  {publishing ? "PUBLISHING..." : "↗ PUBLISH ARTWORK"}
                </button>

              </div>

              
              {publishedUrl && (
                <div className="published-artwork-link">
                  <div className="published-header">
                    <span className="published-status">
                      <i />
                      PUBLISHED SUCCESSFULLY
                    </span>
                    <h3>Your composition is now online.</h3>
                    <p>
                      Your artwork has been saved to the DATASCAPE public gallery.
                      Share the link or open its public viewing page.
                    </p>
                  </div>

                  <div className="published-url-container">
                    <span className="published-url-label">PUBLIC ARTWORK LINK</span>

                    <a
                      className="published-url"
                      href={publishedUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {publishedUrl}
                    </a>
                  </div>

                  <div className="published-actions">
                    <button
                      className="discover-button"
                      onClick={copyPublishedUrl}
                    >
                      COPY LINK ↗
                    </button>

                    <a
                      className="discover-button published-view-button"
                      href={publishedUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      VIEW ARTWORK ↗
                    </a>
                  </div>
                </div>
              )}

            </div>

            {/* SEED REGENERATION */}
            <section className="seed-section">
              <div>
                <span className="eyebrow">
                  REPRODUCE AN ARTWORK
                </span>

                <p>
                  Enter a previous artwork seed to recreate
                  its original composition.
                </p>
              </div>

              <div className="seed-controls">
                <input
                  type="number"
                  min="1"
                  max="2147483646"
                  step="1"
                  value={seedInput}
                  onChange={(e) => setSeedInput(e.target.value)}
                  placeholder="Enter artwork seed"
                  aria-label="Artwork seed"
                />

                <button
                  className="discover-button"
                  onClick={regenerateFromSeed}
                >
                  REGENERATE ↗
                </button>
              </div>

              {seedError && (
                <p className="error">{seedError}</p>
              )}
            </section>

          </section>

          {/* WEATHER DATA */}
          <section className="data-section">

            <div className="section-heading">
              <span>02 / SOURCE DATA</span>
              <span>OPEN-METEO · CURRENT CONDITIONS</span>
            </div>

            <div className="weather-grid">
              <WeatherMetric
                label="TEMPERATURE"
                value={`${weather.temperature}°C`}
              />

              <WeatherMetric
                label="HUMIDITY"
                value={`${weather.humidity}%`}
              />

              <WeatherMetric
                label="WIND SPEED"
                value={`${weather.windSpeed} km/h`}
              />

              <WeatherMetric
                label="CLOUD COVER"
                value={`${weather.cloudCover}%`}
              />

              <WeatherMetric
                label="PRECIPITATION"
                value={`${weather.precipitation} mm`}
              />
            </div>

          </section>

          {/* NORMALIZED PARAMETERS */}
          <section className="data-section">

            <div className="section-heading">
              <span>03 / GENERATION PARAMETERS</span>
              <span>NORMALIZED VALUES</span>
            </div>

            <div className="parameter-list">
              {Object.entries(normalized).map(
                ([key, value]) => (
                  <div className="parameter" key={key}>
                    <span>{key.toUpperCase()}</span>

                    <div className="parameter-track">
                      <div
                        className="parameter-fill"
                        style={{
                          width: `${value * 100}%`
                        }}
                      />
                    </div>

                    <span>{value.toFixed(2)}</span>
                  </div>
                )
              )}
            </div>

          </section>
        </>
      )}

      {/* FOOTER */}
      <footer>
        <span>DATASCAPE © 2026</span>
        <span>
          GENERATED BY DATA. DEFINED BY ALGORITHM.
        </span>
      </footer>

    </main>
  );
}

function WeatherMetric({ label, value }) {
  return (
    <div className="weather-metric">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function App() {
  const match = window.location.pathname.match(
    /^\/artwork\/([^/]+)\/?$/
  );

  if (match) {
    return (
      <PublicArtwork
        artworkId={decodeURIComponent(match[1])}
      />
    );
  }

  return <GeneratorApp />;
}

export default App;