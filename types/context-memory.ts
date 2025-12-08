export interface PersonaProfile {
  id: string;
  name: string;
  description: string;
  tags: string[];
  painPoints: string[];
  toneHints: string[];
}

export interface SceneTemplate {
  id: string;
  category: string;
  situation: string;
  babyAgeRange: string;
  personaTag?: string;
  sceneText: string;
  allowedProductTypes: string[];
  notes?: string;
}

export interface ContentRule {
  id: string;
  name: string;
  description: string;
  rules: Record<string, unknown>;
}
