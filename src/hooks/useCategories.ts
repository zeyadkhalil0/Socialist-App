import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { Category } from '../types';

export function useCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchCategories = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('categories')
      .select('*')
      .order('display_order', { ascending: true });
    setCategories(data || []);
    setLoading(false);
  };

  useEffect(() => { fetchCategories(); }, []);

  const addCategory = async (cat: Omit<Category, 'id'>) => {
    const { data, error } = await supabase.from('categories').insert([cat]).select().single();
    if (!error && data) { setCategories(prev => [...prev, data]); }
    return { data, error };
  };

  const updateCategory = async (id: string, updates: Partial<Category>) => {
    const { data, error } = await supabase.from('categories').update(updates).eq('id', id).select().single();
    if (!error && data) { setCategories(prev => prev.map(c => c.id === id ? data : c)); }
    return { data, error };
  };

  const deleteCategory = async (id: string) => {
    const { error } = await supabase.from('categories').delete().eq('id', id);
    if (!error) { setCategories(prev => prev.filter(c => c.id !== id)); }
    return { error };
  };

  return { categories, loading, fetchCategories, addCategory, updateCategory, deleteCategory };
}
