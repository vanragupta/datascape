
import {
  tablesDB,
  storage,
  APPWRITE_CONFIG,
} from "./appwrite";

export async function getPublicArtwork(artworkId) {
  if (!artworkId) {
    throw new Error("Artwork ID is missing.");
  }

  const row = await tablesDB.getRow({
    databaseId: APPWRITE_CONFIG.databaseId,
    tableId: APPWRITE_CONFIG.tableId,
    rowId: artworkId,
  });

  let weather = row.weather;

  if (typeof weather === "string") {
    weather = JSON.parse(weather);
  }

  const imageUrl = storage.getFileView({
    bucketId: APPWRITE_CONFIG.bucketId,
    fileId: row.imageId,
  });

  return {
    id: row.$id,
    imageId: row.imageId,
    imageUrl,
    engine: row.engine,
    seed: row.seed,
    weather,
    createdAt: row.$createdAt,
  };
}
