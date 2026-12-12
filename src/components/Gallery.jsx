
import { useEffect, useState } from "react";

import {
  getArtworks,
  deleteArtwork
} from "../utils/gallery";

export default function Gallery({ onBack, onReproduce }) {
  const [artworks, setArtworks] = useState([]);
  const [selectedArtwork, setSelectedArtwork] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    let imageURLs = [];

    async function loadGallery() {
      try {
        const savedArtworks = await getArtworks();

        if (!active) return;

        const formattedArtworks = savedArtworks.map((artwork) => {
          const imageURL = URL.createObjectURL(artwork.image);
          imageURLs.push(imageURL);

          return {
            ...artwork,
            imageURL
          };
        });

        setArtworks(formattedArtworks);
      } catch (err) {
        console.error("Gallery loading failed:", err);

        if (active) {
          setError("Unable to load your gallery.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadGallery();

    return () => {
      active = false;
      imageURLs.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  async function handleDelete(artwork) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this artwork?"
    );

    if (!confirmed) return;

    try {
      await deleteArtwork(artwork.id);

      if (selectedArtwork?.id === artwork.id) {
        setSelectedArtwork(null);
      }

      setArtworks((current) =>
        current.filter((item) => item.id !== artwork.id)
      );

      setError("");
    } catch (err) {
      console.error("Artwork deletion failed:", err);
      setError("Unable to delete this artwork.");
    }
  }

  function formatDate(date) {
    return new Date(date).toLocaleString();
  }

  function downloadArtwork(artwork) {
    const link = document.createElement("a");

    link.href = artwork.imageURL;
    link.download = `datascape-${artwork.engine
      .toLowerCase()
      .replace(/\s+/g, "-")}-${artwork.seed}.png`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  return (
    <main className="app gallery-page">

      {/* HEADER */}
      <header className="header">
        <div className="brand">
          <span className="brand-icon">✳</span>
          <span>DATASCAPE</span>
        </div>

        <span className="header-label">
          YOUR COLLECTION
        </span>

        <button
          className="weather-button"
          onClick={onBack}
        >
          ← BACK TO ARTWORK
        </button>
      </header>

      {/* GALLERY INTRO */}
      <section className="gallery-intro">
        <p className="eyebrow">DATASCAPE / ARCHIVE</p>

        <h1>
          Your visual<br />collection.
        </h1>

        <p className="subtitle">
          Every saved composition is a snapshot of an
          atmosphere, a seed, and an algorithm.
        </p>

        <p className="gallery-count">
          {artworks.length} SAVED ARTWORK
          {artworks.length !== 1 ? "S" : ""}
        </p>
      </section>

      {loading && (
        <p className="gallery-message">
          Loading your collection...
        </p>
      )}

      {error && (
        <p className="error">{error}</p>
      )}

      {/* EMPTY STATE */}
      {!loading && !error && artworks.length === 0 && (
        <section className="gallery-empty">
          <div className="empty-symbol">✳</div>

          <h2>Your gallery is waiting.</h2>

          <p>
            Generate an artwork and save it to start
            building your collection.
          </p>

          <button
            className="discover-button"
            onClick={onBack}
          >
            CREATE YOUR FIRST ARTWORK ↗
          </button>
        </section>
      )}

      {/* GALLERY GRID */}
      {!loading && artworks.length > 0 && (
        <section className="gallery-grid">
          {artworks.map((artwork) => (
            <article
              className="gallery-card"
              key={artwork.id}
            >
              <button
                className="gallery-card-open"
                onClick={() => setSelectedArtwork(artwork)}
                aria-label={`View ${artwork.engine} artwork`}
              >
                <div className="gallery-image">
                  <img
                    src={artwork.imageURL}
                    alt={`${artwork.engine} artwork`}
                  />
                </div>
              </button>

              <div className="gallery-card-content">

                <div className="gallery-card-heading">
                  <h2>{artwork.engine}</h2>

                  <button
                    className="gallery-delete"
                    onClick={() => handleDelete(artwork)}
                    aria-label="Delete artwork"
                    title="Delete artwork"
                  >
                    ×
                  </button>
                </div>

                <p className="gallery-seed">
                  SEED: {artwork.seed}
                </p>

                <p className="gallery-date">
                  {formatDate(artwork.createdAt)}
                </p>

              </div>
            </article>
          ))}
        </section>
      )}

      {/* ARTWORK DETAIL VIEW */}
      {selectedArtwork && (
        <div
          className="artwork-modal"
          onClick={() => setSelectedArtwork(null)}
        >
          <div
            className="artwork-modal-content"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="artwork-modal-header">
              <div>
                <span className="eyebrow">
                  DATASCAPE / ARTWORK DETAIL
                </span>

                <h2>{selectedArtwork.engine}</h2>
              </div>

              <button
                className="modal-close"
                onClick={() => setSelectedArtwork(null)}
                aria-label="Close artwork details"
              >
                ×
              </button>
            </div>

            <div className="artwork-modal-image">
              <img
                src={selectedArtwork.imageURL}
                alt={`${selectedArtwork.engine} artwork`}
              />
            </div>

            <div className="artwork-detail-grid">

              <div className="artwork-detail-item">
                <span>ENGINE</span>
                <strong>{selectedArtwork.engine}</strong>
              </div>

              <div className="artwork-detail-item">
                <span>SEED</span>
                <strong>{selectedArtwork.seed}</strong>
              </div>

              <div className="artwork-detail-item">
                <span>CREATED</span>
                <strong>
                  {formatDate(selectedArtwork.createdAt)}
                </strong>
              </div>

              {selectedArtwork.weather && (
                <>
                  <div className="artwork-detail-item">
                    <span>TEMPERATURE</span>
                    <strong>
                      {selectedArtwork.weather.temperature}°C
                    </strong>
                  </div>

                  <div className="artwork-detail-item">
                    <span>HUMIDITY</span>
                    <strong>
                      {selectedArtwork.weather.humidity}%
                    </strong>
                  </div>

                  <div className="artwork-detail-item">
                    <span>WIND SPEED</span>
                    <strong>
                      {selectedArtwork.weather.windSpeed} km/h
                    </strong>
                  </div>

                  <div className="artwork-detail-item">
                    <span>CLOUD COVER</span>
                    <strong>
                      {selectedArtwork.weather.cloudCover}%
                    </strong>
                  </div>

                  <div className="artwork-detail-item">
                    <span>PRECIPITATION</span>
                    <strong>
                      {selectedArtwork.weather.precipitation} mm
                    </strong>
                  </div>
                </>
              )}

            </div>

            <div className="artwork-modal-actions">

              <button
                className="discover-button"
                onClick={() => downloadArtwork(selectedArtwork)}
              >
                ↓ DOWNLOAD PNG
              </button>

              <button
                className="discover-button"
                onClick={() => handleDelete(selectedArtwork)}
              >
                DELETE ARTWORK
              </button>

              <button
                className="discover-button"
                onClick={() => onReproduce(selectedArtwork)}
                disabled={!onReproduce}
              >
                ↻ RECREATE ARTWORK
              </button>

            </div>

          </div>
        </div>
      )}

      {/* FOOTER */}
      <footer>
        <span>DATASCAPE © 2026</span>
        <span>YOUR ATMOSPHERE. YOUR COLLECTION.</span>
      </footer>

    </main>
  );
}
