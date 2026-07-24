import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { Profile } from '../types';

const DEFAULT_PROFILE: Profile = {
  id: '',
  name: 'Zeyad Muhammad Khalil',
  username: 'zeyad.tech',
  bio: 'React Frontend Engineer • Tech Content Creator • DEPI Top Achiever',
  avatar_url: '',
  verified: true,
  primary_color: '#389efd',
  accent_color: '#ff6a71',
  dark_mode: false,
};

export function useProfile() {
  const [profile, setProfile] = useState<Profile>(DEFAULT_PROFILE);
  const [loading, setLoading] = useState(true);

  const fetchProfile = async () => {
    setLoading(true);
    const { data } = await supabase.from('profile').select('*').limit(1).single();
    if (data) setProfile(data);
    setLoading(false);
  };

  useEffect(() => { fetchProfile(); }, []);

  const updateProfile = async (updates: Partial<Profile>) => {
    const { data, error } = await supabase
      .from('profile')
      .upsert({ ...profile, ...updates })
      .select()
      .single();
    if (!error && data) setProfile(data);
    return { data, error };
  };

  const uploadAvatar = async (file: File) => {
    const ext = file.name.split('.').pop();
    const path = `avatars/avatar.${ext}`;
    const { error: uploadError } = await supabase.storage.from('media').upload(path, file, { upsert: true });
    if (uploadError) return { url: null, error: uploadError };
    const { data } = supabase.storage.from('media').getPublicUrl(path);
    return { url: data.publicUrl, error: null };
  };

  return { profile, loading, fetchProfile, updateProfile, uploadAvatar };
}
