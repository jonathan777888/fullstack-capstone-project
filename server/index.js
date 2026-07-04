require("dotenv").config();

const natural = require("natural");
const app = require("./app");
const { connectToDatabase } = require("./db");

const PORT = process.env.PORT || 5000;

async function startServer() {
  await connectToDatabase();

  const tokenizer = new natural.WordTokenizer();
  console.log(tokenizer.tokenize("GiftLink search ready"));

  app.listen(PORT, () => {
    console.log(`GiftLink server running on port ${PORT}`);
  });
}

startServer().catch((error) => {
  console.error(error);
  process.exit(1);
});
