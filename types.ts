export interface EditableLayer {
  id: string;
  name: string;
  type: 'shape' | 'text' | 'image';
  value: string;
  property: 'fill' | 'stroke' | 'content' | 'source';
  ref?: any; // Reference to the node in the Lottie JSON object
}

export interface Asset {
  id: string;
  name: string;
  src: string;
  type: 'png' | 'jpg' | 'svg';
}

export interface Log {
  id: string;
  time: string;
  msg: string;
  type: 'info' | 'success' | 'error' | 'system';
}

export interface Template {
  id: string;
  name: string;
  type: string;
  size: string;
  category: 'logo' | 'icon' | 'abstract' | 'mylibrary';
  db_id?: string; // ID from Supabase
}

export interface ColorPalette {
  name: string;
  colors: string[];
  description?: string;
}

// Supabase Types
export interface UserProfile {
  id: string;
  email?: string;
}