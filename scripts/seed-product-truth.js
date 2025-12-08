/**
 * Simple seed script to copy the seed dataset into the live product-truth.json file.
 * Usage: npm run seed:product-truth
 */
const fs = require("fs");
const path = require("path");

const seedPath = path.join(process.cwd(), "data", "product-truth-seed.json");
const targetPath = path.join(process.cwd(), "data", "product-truth.json");

function main() {
  if (!fs.existsSync(seedPath)) {
    console.error(`Seed file not found: ${seedPath}`);
    process.exit(1);
  }

  const raw = fs.readFileSync(seedPath, "utf8");
  fs.writeFileSync(targetPath, raw, "utf8");
  console.log(`Seeded product truth from ${seedPath} -> ${targetPath}`);
}

main();
