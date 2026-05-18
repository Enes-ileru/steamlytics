/* eslint-disable react-hooks/exhaustive-deps */
/**
 * @file hooks/useSteamData.js
 * @description Steamlytics — Veri Çekme Hook'ları
 *
 * React bileşenlerinde API çağrılarını yönetmek için özel hook'lar.
 * loading/error/data state'lerini otomatik yönetir.
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { fetchTop100, fetchAllGames, searchGames, fetchStats } from '../api';

/**
 * Genel amaçlı asenkron veri yükleme hook'u.
 * @param {Function} fetchFn - Çağrılacak async fonksiyon
 * @param {Array}    deps    - useEffect bağımlılıkları
 * @returns {{ data, loading, error, refetch }}
 */
export function useAsyncData(fetchFn, deps = []) {
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);
  const mountedRef = useRef(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchFn();
      if (mountedRef.current) setData(result);
    } catch (err) {
      if (mountedRef.current) setError(err.message);
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    mountedRef.current = true;
    load();
    return () => { mountedRef.current = false; };
  }, [load]);

  return { data, loading, error, refetch: load };
}

/**
 * Top 100 oyun listesini çeker.
 * Dashboard ve hızlı görünüm için kullanılır.
 * @returns {{ games, stats, loading, error, refetch }}
 */
export function useTop100() {
  const { data, loading, error, refetch } = useAsyncData(fetchTop100, []);
  return { games: data?.games || [], loading, error, refetch };
}

/**
 * Dashboard istatistiklerini çeker.
 * @returns {{ stats, loading, error }}
 */
export function useStats() {
  const { data, loading, error, refetch } = useAsyncData(fetchStats, []);
  return { stats: data?.stats || null, loading, error, refetch };
}

/**
 * Tüm oyunları sayfalı olarak yükler.
 * "Daha Fazla Yükle" butonu ile her çağrıda +1000 oyun eklenir.
 * @returns {{ games, page, totalLoaded, loading, error, loadMore, hasMore }}
 */
export function useAllGames() {
  const [games, setGames]   = useState([]);
  const [page, setPage]     = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError]   = useState(null);
  const [hasMore, setHasMore] = useState(true);
  const [initialDone, setInitialDone] = useState(false);

  // İlk yükleme (sayfa 0)
  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const res = await fetchAllGames(0);
        setGames(res.games || []);
        setHasMore((res.games || []).length >= 500);
        setInitialDone(true);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  /**
   * Sonraki sayfayı yükler ve mevcut listeye ekler.
   */
  const loadMore = useCallback(async () => {
    if (loading || !hasMore) return;
    const nextPage = page + 1;
    setLoading(true);
    try {
      const res = await fetchAllGames(nextPage);
      const newGames = res.games || [];
      setGames(prev => {
        // Tekrar eden appid'leri filtrele
        const existing = new Set(prev.map(g => g.appid));
        const unique = newGames.filter(g => !existing.has(g.appid));
        return [...prev, ...unique];
      });
      setPage(nextPage);
      setHasMore(newGames.length >= 500);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [loading, hasMore, page]);

  return { games, page, totalLoaded: games.length, loading, error, loadMore, hasMore, initialDone };
}

/**
 * Oyun arama hook'u — debounce (500ms) ile gereksiz API çağrılarını önler.
 * @param {string} query - Arama terimi
 * @returns {{ results, searching, error }}
 */
export function useGameSearch(query) {
  const [results, setResults]     = useState([]);
  const [searching, setSearching] = useState(false);
  const [error, setError]         = useState(null);
  const timerRef = useRef(null);

  useEffect(() => {
    if (query.length < 2) { setResults([]); return; }

    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(async () => {
      setSearching(true);
      setError(null);
      try {
        const res = await searchGames(query);
        setResults(res.games || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setSearching(false);
      }
    }, 500);

    return () => clearTimeout(timerRef.current);
  }, [query]);

  return { results, searching, error };
}
