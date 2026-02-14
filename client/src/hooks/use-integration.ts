import { useQuery } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";

// ============================================
// Integration Hooks
// ============================================

// Check connection status for a specific GHL Location ID
export function useConnectionStatus(locationId: string | null) {
  return useQuery({
    queryKey: [api.internal.status.path, locationId],
    queryFn: async () => {
      if (!locationId) return null;
      
      const url = buildUrl(api.internal.status.path, { locationId });
      const res = await fetch(url);
      
      if (res.status === 404) {
        return null; // Not connected/Not found
      }
      
      if (!res.ok) {
        throw new Error("Failed to fetch connection status");
      }

      // We use the response schema from routes to ensure type safety
      // In a real app we'd parse this, but for now we cast or trust the backend
      return (await res.json()) as {
        isGhlConnected: boolean;
        isWafeqConnected: boolean;
        locationId: string;
      };
    },
    enabled: !!locationId && locationId.length > 0,
    retry: false,
  });
}
