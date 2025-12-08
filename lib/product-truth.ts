import fs from "fs";
import path from "path";
import type { ProductTruth } from "../types/product-truth.ts";

let cachedTruths: ProductTruth[] | null = null;

function loadTruthFile(): ProductTruth[] {
  if (cachedTruths) return cachedTruths;
  const filePath = path.join(process.cwd(), "data", "product-truth.json");
  const seedPath = path.join(process.cwd(), "data", "product-truth-seed.json");
  if (!fs.existsSync(filePath)) {
    cachedTruths = [];
    return cachedTruths;
  }
  try {
    const raw = fs.readFileSync(filePath, { encoding: "utf8" });
    const parsed = JSON.parse(raw.replace(/^\uFEFF/, "")) as { products?: ProductTruth[] } | ProductTruth[];
    const list = Array.isArray(parsed) ? parsed : parsed.products;
    cachedTruths = Array.isArray(list) ? list : [];
  } catch (err) {
    console.error("[product-truth] Failed to read product-truth.json, trying seed", err);
    try {
      const raw = fs.readFileSync(seedPath, { encoding: "utf8" });
      const parsed = JSON.parse(raw.replace(/^\uFEFF/, "")) as { products?: ProductTruth[] } | ProductTruth[];
      const list = Array.isArray(parsed) ? parsed : parsed.products;
      cachedTruths = Array.isArray(list) ? list : [];
    } catch (seedErr) {
      console.error("[product-truth] Failed to read seed file", seedErr);
      cachedTruths = [];
    }
  }
  return cachedTruths;
}

function normalize(value: string) {
  return value.trim().toLowerCase();
}

export function findProductTruth(category: string, name: string): ProductTruth | null {
  const truths = loadTruthFile();
  if (!category || !name) return null;
  const nCategory = normalize(category);
  const nName = normalize(name);
  return truths.find((p) => normalize(p.category) === nCategory && normalize(p.name) === nName) || null;
}

export function getAllProductTruths(): ProductTruth[] {
  return loadTruthFile();
}
