import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { Platform, Click } from '../types';

export function useAnalytics() {
  const [clicks, setClicks] = useState<Click[]>([]);
  const [topPlatforms, setTopPlatforms] = useState<Platform[]>([]);
  const [totalClicks, setTotalClicks] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchAnalytics = async () => {
    setLoading(true);
    const { data: clickData } = await supabase
      .from('clicks')
      .select('*')
      .order('clicked_at', { ascending: false })
      .limit(100);

    const { data: platformData } = await supabase
      .from('platforms')
      .select('*')
      .order('click_count', { ascending: false })
      .limit(5);

    setClicks(clickData || []);
    setTopPlatforms(platformData || []);
    setTotalClicks(clickData?.length || 0);
    setLoading(false);
  };

  useEffect(() => { fetchAnalytics(); }, []);

  const getClicksByDay = () => {
    const map: Record<string, number> = {};
    clicks.forEach(c => {
      const day = c.clicked_at.slice(0, 10);
      map[day] = (map[day] || 0) + 1;
    });
    return Object.entries(map).map(([date, count]) => ({ date, count })).slice(-7);
  };

  return { clicks, topPlatforms, totalClicks, loading, fetchAnalytics, getClicksByDay };
}
