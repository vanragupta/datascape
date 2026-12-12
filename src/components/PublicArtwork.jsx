
import { useEffect, useState } from "react";
import { getPublicArtwork } from "../services/publicArtwork";

export default function PublicArtwork({ artworkId }) {
  const [artwork, setArtwork] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadArtwork() {
      try {
        setLoading(true);
        const result = await getPublicArtwork(artworkId);

        if (!cancelled) {
          setArtwork(result);
          setError("");
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Unable to load this artwork.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadArtwork();

    return () => {
      cancelled = true;
    };
  }, [artworkId]);

  const shareUrl = window.location.href;

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      alert("Artwork link copied!");
    } catch {
      alert("Unable to copy the link. Please copy it from your browser.");
    }
  }

  if (loading) {
    return <main className="public-page"><p>LOADING COMPOSITION...</p></main>;
  }

  if (error || !artwork) {
    return (
      <main className="public-page">
        <p>{error || "Artwork not found."}</p>
        <a href="/">CREATE YOUR OWN ARTWORK ↗</a>
      </main>
    );
  }

  const weather = artwork.weather || {};

  const metadata = [
    { label: "ENGINE", value: artwork.engine },
    { label: "SEED", value: artwork.seed },
    { label: "TEMPERATURE", value: weather.temperature != null ? `${weather.temperature}°C` : "—" },
    { label: "HUMIDITY", value: weather.humidity != null ? `${weather.humidity}%` : "—" },
    { label: "WIND SPEED", value: weather.windSpeed != null ? `${weather.windSpeed} km/h` : "—" },
    { label: "CLOUD COVER", value: weather.cloudCover != null ? `${weather.cloudCover}%` : "—" },
  ];

  return (
    <main className="public-page">
      <div className="public-container">
        <p className="public-eyebrow">PUBLISHED COMPOSITION</p>

        <h1 className="public-title">{artwork.engine}</h1>

        <div className="public-artwork-frame">
          <img
            src={artwork.imageUrl}
            alt={`${artwork.engine} generative artwork`}
            className="public-artwork-image"
          />
        </div>

        <section className="public-metadata">
          {metadata.map((item) => (
            <div className="public-metadata-item" key={item.label}>
              <span className="public-metadata-label">{item.label}</span>
              <span className="public-metadata-value">{item.value}</span>
            </div>
          ))}
        </section>

        <div className="public-actions">
          <a className="public-home-link" href="/">
            CREATE YOUR OWN ARTWORK ↗
          </a>

          <button className="public-copy-button" onClick={copyLink}>
            COPY SHARE LINK ↗
          </button>
        </div>
      </div>
    </main>
  );
}
