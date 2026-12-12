
import { functions, APPWRITE_CONFIG } from "./appwrite";

export async function publishArtwork({
  imageBase64,
  engine,
  seed,
  weather,
}) {
  if (!imageBase64 || !engine || !weather) {
    throw new Error("Artwork data is incomplete.");
  }

  try {
    const execution = await functions.createExecution({
      functionId: APPWRITE_CONFIG.functionId,
      body: JSON.stringify({
        imageBase64,
        engine,
        seed,
        weather,
      }),
      async: false,
      method: "POST",
    });

    if (execution.status !== "completed") {
      throw new Error(
        execution.errors || "Artwork publishing failed."
      );
    }

    let result;

    try {
      result = JSON.parse(execution.responseBody);
    } catch {
      throw new Error("Invalid response from publishing server.");
    }

    if (!result.success || !result.artworkId) {
      throw new Error(
        result.error || "Unable to publish artwork."
      );
    }

    const shareUrl = new URL(
      `/artwork/${result.artworkId}`,
      window.location.origin
    ).toString();

    return {
      artworkId: result.artworkId,
      imageId: result.imageId,
      shareUrl,
    };

  } catch (error) {
    console.error("DATASCAPE publishing error:", error);
    throw new Error(
      error.message || "Unable to publish artwork."
    );
  }
}
