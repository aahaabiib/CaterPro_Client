import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;

// Reuse one connection across hot reloads (dev) and warm serverless invocations (prod)
const globalForMongo = globalThis;

export const mongoClient =
  globalForMongo._caterproMongo ?? new MongoClient(uri || "mongodb://127.0.0.1:27017");

if (!globalForMongo._caterproMongo) globalForMongo._caterproMongo = mongoClient;

export const db = mongoClient.db(process.env.DB_NAME || "caterpro");
