require("dotenv").config();

const gifts = require("./data/gifts.json");
const { connectToDatabase } = require("./db");

async function seed() {
  const db = await connectToDatabase();

  await db.collection("gifts").deleteMany({});

  const result = await db.collection("gifts").insertMany(gifts);

  console.log("inserted_items");
  console.log(`${result.insertedCount} documents imported into MongoDB`);
  console.log(JSON.stringify(result, null, 2));

  process.exit(0);
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
