import fs from "fs";
import path from "path";
import { ContentRule, PersonaProfile, SceneTemplate } from "../types/context-memory";

interface RagInput {
  category: string;
  tags?: string[];
  style?: string;
}

interface RagResult {
  personas: PersonaProfile[];
  scenes: SceneTemplate[];
  rules: ContentRule[];
}

function loadJson<T>(filename: string): T {
  const p = path.join(process.cwd(), "data", filename);
  const raw = fs.readFileSync(p, "utf8");
  return JSON.parse(raw) as T;
}

const personaData: PersonaProfile[] = (() => {
  try {
    return loadJson<PersonaProfile[]>("persona-profiles.json");
  } catch (err) {
    console.error("[context-memory] failed to load persona-profiles.json", err);
    return [];
  }
})();

const sceneData: SceneTemplate[] = (() => {
  try {
    return loadJson<SceneTemplate[]>("scene-templates.json");
  } catch (err) {
    console.error("[context-memory] failed to load scene-templates.json", err);
    return [];
  }
})();

const ruleData: ContentRule[] = (() => {
  try {
    return loadJson<ContentRule[]>("content-rules.json");
  } catch (err) {
    console.error("[context-memory] failed to load content-rules.json", err);
    return [];
  }
})();

function scoreByTags(target: string[], candidate: string[]) {
  const set = new Set(target.map((t) => t.toLowerCase()));
  return candidate.reduce((acc, t) => (set.has(t.toLowerCase()) ? acc + 1 : acc), 0);
}

export function fetchContextMemory(input: RagInput): RagResult {
  const tags = input.tags || [];
  const personas = [...personaData]
    .map((p) => ({ p, score: scoreByTags(tags, p.tags) + scoreByTags(tags, p.painPoints) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 2)
    .map(({ p }) => p);

  const scenes = sceneData
    .filter((s) => s.category === input.category)
    .map((s) => ({ s, score: scoreByTags(tags, s.allowedProductTypes) + (s.personaTag && tags.includes(s.personaTag) ? 1 : 0) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(({ s }) => s);

  const rules = [...ruleData].slice(0, 2);

  return { personas, scenes, rules };
}
