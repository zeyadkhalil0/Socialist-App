import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { Platform } from '../types';

export function useLinks() {
  const [platforms, setPlatforms] = useState<Platform[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPlatforms = async (visibleOnly = false) => {
    setLoading(true);
    let query = supabase
      .from('platforms')
      .select('*')
      .order('display_order', { ascending: true });

    if (visibleOnly) query = query.eq('is_visible', true);

    const { data, error } = await query;
    if (error) { setError(error.message); }
    else { setPlatforms(data || []); }
    setLoading(false);
  };

  useEffect(() => { fetchPlatforms(); }, []);

  const addPlatform = async (platform: Omit<Platform, 'id' | 'click_count' | 'created_at' | 'updated_at'>) => {
    const { data, error } = await supabase
      .from('platforms')
      .insert([{ ...platform, click_count: 0 }])
      .select()
      .single();
    if (!error && data) { setPlatforms(prev => [...prev, data].sort((a, b) => a.display_order - b.display_order)); }
    return { data, error };
  };

  const updatePlatform = async (id: string, updates: Partial<Platform>) => {
    const { data, error } = await supabase
      .from('platforms')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();
    if (!error && data) { setPlatforms(prev => prev.map(p => p.id === id ? data : p)); }
    return { data, error };
  };

  const deletePlatform = async (id: string) => {
    const { error } = await supabase.from('platforms').delete().eq('id', id);
    if (!error) { setPlatforms(prev => prev.filter(p => p.id !== id)); }
    return { error };
  };

  const toggleVisibility = async (id: string, visible: boolean) => {
    return updatePlatform(id, { is_visible: visible });
  };

  const reorderPlatforms = async (reordered: Platform[]) => {
    setPlatforms(reordered);
    const updates = reordered.map((p, i) => ({ id: p.id, display_order: i }));
    for (const update of updates) {
      await supabase.from('platforms').update({ display_order: update.display_order }).eq('id', update.id);
    }
  };

  const recordClick = async (platformId: string) => {
    await supabase.from('clicks').insert([{ platform_id: platformId }]);
    await supabase.from('platforms').update({ click_count: (platforms.find(p => p.id === platformId)?.click_count ?? 0) + 1 }).eq('id', platformId);
  };

  return { platforms, loading, error, fetchPlatforms, addPlatform, updatePlatform, deletePlatform, toggleVisibility, reorderPlatforms, recordClick };
}
