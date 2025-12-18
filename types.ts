
export enum MaterialType {
  PBT = 'PBT',
  ABS = 'ABS',
  PC = 'PC'
}

export interface KeycapDesign {
  id: string;
  name: string;
  baseColor: string;
  accentColor: string;
  material: MaterialType;
  textureDetail: string;
  legendImage?: string;
  legendPrompt?: string;
  layout: 'Top' | 'Front Side' | 'Full';
}

export interface DesignResponse {
  prompt_for_visual: string;
  base_color: string;
  accent_color: string;
  material: MaterialType;
  texture_detail: string;
  design_layout: 'Top' | 'Front Side' | 'Full';
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}
