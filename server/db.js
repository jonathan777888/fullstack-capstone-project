const { MongoClient } = require("mongodb");

let client;
let db;

async function connectToDatabase() {
  if (db) {
    return db;
  }

  const uri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017";
  const dbName = process.env.DB_NAME || "giftlink";

  client = new MongoClient(uri);

  await client.connect();

  db = client.db(dbName);
  return db;
}

module.exports = { connectToDatabase };
