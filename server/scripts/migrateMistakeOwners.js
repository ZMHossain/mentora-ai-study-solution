// Mistakes saved before they were linked to students have no userId, so nobody
// can be shown them. By default this only counts them. With --apply it moves
// them to the "mistakebooks_unowned" collection, so nothing is lost.
import "dotenv/config";
import mongoose from "mongoose";
import { MistakeBook } from "../models/MistakeBook.js";

const mongoUri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/mentora";
const apply = process.argv.includes("--apply");
const archiveName = "mistakebooks_unowned";
const unowned = { userId: { $exists: false } };

try {
  await mongoose.connect(mongoUri, { autoIndex: false });
  const mistakes = MistakeBook.collection;
  const ids = (
    await mistakes.find(unowned, { projection: { _id: 1 } }).toArray()
  ).map(({ _id }) => _id);
  console.log(`${ids.length} mistake(s) have no owner.`);

  if (!apply) {
    console.log("Nothing was changed. Run again with --apply to move them.");
  } else {
    await mistakes.createIndex({ userId: 1, createdAt: -1 });
    if (ids.length) {
      const batch = { _id: { $in: ids } };
      // Copy before deleting, and overwrite on a rerun, so stopping is safe.
      await mistakes
        .aggregate([
          { $match: batch },
          { $merge: { into: archiveName, whenMatched: "replace" } },
        ])
        .toArray();
      const copied = await mongoose.connection
        .collection(archiveName)
        .countDocuments(batch);
      if (copied !== ids.length) {
        throw new Error(`Copied ${copied} of ${ids.length}; deleted nothing.`);
      }
      await mistakes.deleteMany({ ...batch, ...unowned });
    }
    console.log(`Moved ${ids.length} mistake(s) to ${archiveName}.`);
  }
} catch (error) {
  console.error("Unable to migrate mistakes:", error);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
