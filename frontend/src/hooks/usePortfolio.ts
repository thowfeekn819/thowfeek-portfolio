import { useCallback, useEffect, useState } from 'react';
import { publicApi } from '../services/api';
import type { PortfolioData } from '../types/portfolio';

export function usePortfolio() {
  const [data, setData] = useState<PortfolioData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await publicApi.getPortfolio();
      setData(res);
      if (res.site_settings?.seo_title) {
        document.title = res.site_settings.seo_title;
      }
      if (res.site_settings?.seo_description) {
        const meta = document.querySelector('meta[name="description"]');
        if (meta) {
          meta.setAttribute('content', res.site_settings.seo_description);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load portfolio data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return { data, loading, error, reload: load };
}
