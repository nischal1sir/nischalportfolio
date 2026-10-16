import { useEffect } from 'react';

const PING_INTERVAL_MS = 14 * 60 * 1000; // 14 minutes — just under Render's 15 min sleep window
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

/**
 * Keeps the backend alive by pinging /api/health every 14 minutes.
 * Render free-tier spins down after 15 minutes of inactivity — this prevents that.
 */
export function useKeepAlive() {
  useEffect(() => {
    const ping = async () => {
      try {
        const res = await fetch(`${API_URL}/health`);
        if (res.ok) {
          const data = await res.json();
          console.log(`[KeepAlive] Backend alive — uptime: ${data.uptime ?? 'unknown'}`);
        } else {
          console.warn(`[KeepAlive] Health check returned ${res.status}`);
        }
      } catch (err) {
        console.warn('[KeepAlive]  Could not reach backend:', err);
      }
    };

    // Ping immediately on mount
    ping();

    // Then ping every 14 minutes
    const interval = setInterval(ping, PING_INTERVAL_MS);

    return () => clearInterval(interval);
  }, []);
}
