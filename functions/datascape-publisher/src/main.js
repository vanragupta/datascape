
import { Client, Storage, TablesDB, ID, Permission, Role } from "node-appwrite";
import { InputFile } from "node-appwrite/file";

export default async ({ req, res, log, error }) => {
  let uploadedFileId = null;

  try {
    // Read the temporary API key supplied by Appwrite for this execution.
    const functionKey = req.headers["x-appwrite-key"];

    if (!functionKey) {
      return res.json({ error: "Missing function authentication." }, 401);
    }

    const client = new Client()
      .setEndpoint(process.env.APPWRITE_FUNCTION_API_ENDPOINT)
      .setProject(process.env.APPWRITE_FUNCTION_PROJECT_ID)
      .setKey(functionKey);

    const storage = new Storage(client);
    const tablesDB = new TablesDB(client);

    const {
      imageBase64,
      engine,
      seed,
      weather
    } = req.bodyJson ?? {};

    // Validate the incoming artwork.
    if (
      typeof imageBase64 !== "string" ||
      !imageBase64.startsWith("data:image/png;base64,") ||
      typeof engine !== "string" ||
      !Number.isInteger(seed) ||
      !weather ||
      typeof weather !== "object"
    ) {
      return res.json({ error: "Invalid artwork data." }, 400);
    }

    const base64Data = imageBase64.split(",")[1];
    const imageBuffer = Buffer.from(base64Data, "base64");

    // Enforce a 9 MB limit before uploading.
    if (imageBuffer.length === 0 || imageBuffer.length > 9 * 1024 * 1024) {
      return res.json({ error: "Image must be smaller than 9 MB." }, 400);
    }

    const fileId = ID.unique();
    uploadedFileId = fileId;

    // Upload the PNG.
    await storage.createFile({
      bucketId: "datascape-artworks",
      fileId,
      file: InputFile.fromBuffer(imageBuffer, `datascape-${seed}.png`),
      permissions: [Permission.read(Role.any())]
    });

    // Store the artwork metadata.
    const row = await tablesDB.createRow({
      databaseId: "datascape-db",
      tableId: "artworks",
      rowId: ID.unique(),
      data: {
        imageId: fileId,
        engine,
        seed,
        weather: JSON.stringify(weather)
      }
    });

    log(`Published artwork ${row.$id}`);

    return res.json({
      success: true,
      artworkId: row.$id,
      imageId: fileId
    });

  } catch (err) {
    error(`Publishing failed: ${err.stack || err.message}`);
    error(`Endpoint configured: ${Boolean(process.env.APPWRITE_FUNCTION_API_ENDPOINT)}`);
    error(`Project ID configured: ${Boolean(process.env.APPWRITE_FUNCTION_PROJECT_ID)}`);
    error(`API key received: ${Boolean(req.headers["x-appwrite-key"])}`);

if (err.cause) {
  error(`Underlying cause: ${err.cause.message || err.cause}`);
}

    // Avoid leaving an orphaned image if metadata creation fails.
    if (uploadedFileId) {
      try {
        const cleanupClient = new Client()
          .setEndpoint(process.env.APPWRITE_FUNCTION_API_ENDPOINT)
          .setProject(process.env.APPWRITE_FUNCTION_PROJECT_ID)
          .setKey(req.headers["x-appwrite-key"]);

        await new Storage(cleanupClient).deleteFile({
          bucketId: "datascape-artworks",
          fileId: uploadedFileId
        });
      } catch (cleanupError) {
        error(`Image cleanup failed: ${cleanupError.message}`);
      }
    }

    return res.json({ error: "Unable to publish artwork." }, 500);
  }
};
