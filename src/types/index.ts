export interface Platform {
  id: string;
  name: string;
  url: string;
  icon: string;
  icon_url?: string | null;
  description: string;
  category_id: string | null;
  display_order: number;
  is_visible: boolean;
  click_count: number;
  button_text: string;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  name: string;
  color: string;
  icon: string;
  display_order: number;
  is_visible: boolean;
}

export interface Profile {
  id: string;
  name: string;
  username: string;
  bio: string;
  avatar_url: string;
  verified: boolean;
  primary_color: string;
  accent_color: string;
  dark_mode: boolean;
}

export interface Click {
  id: string;
  platform_id: string;
  clicked_at: string;
}

export interface PlatformFormData {
  name: string;
  url: string;
  icon: string;
  icon_url?: string | null;
  description: string;
  category_id: string;
  display_order: number;
  is_visible: boolean;
  button_text: string;
}

export interface CategoryFormData {
  name: string;
  color: string;
  icon: string;
  display_order: number;
  is_visible: boolean;
}
