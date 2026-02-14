
import { z } from 'zod';
import { wafeqAuthSchema, ghlWebhookSchema } from './schema';

// ============================================
// API CONTRACT
// ============================================
export const api = {
  // Public endpoints for GHL / Wafeq interactions
  ghl: {
    oauthCallback: {
      method: 'GET' as const,
      path: '/ghl/oauth/callback' as const,
      input: z.object({
        code: z.string(),
        locationId: z.string().optional(), // GHL might send this
      }),
      responses: {
        200: z.string(), // HTML or text response
        400: z.object({ message: z.string() }),
      },
    },
    webhook: {
      method: 'POST' as const,
      path: '/ghl/webhook' as const,
      input: ghlWebhookSchema,
      responses: {
        200: z.object({ received: z.boolean() }),
      },
    },
  },
  wafeq: {
    externalAuth: {
      method: 'POST' as const,
      path: '/wafeq/external-auth' as const,
      input: wafeqAuthSchema,
      responses: {
        200: z.object({ success: z.boolean() }),
        400: z.object({ message: z.string() }),
      },
    },
  },
  // Internal API for the frontend (if needed) to check status
  internal: {
    status: {
      method: 'GET' as const,
      path: '/api/status/:locationId' as const,
      responses: {
        200: z.object({
          isGhlConnected: z.boolean(),
          isWafeqConnected: z.boolean(),
          locationId: z.string(),
        }),
        404: z.object({ message: z.string() }),
      },
    },
  },
};

// ============================================
// HELPER
// ============================================
export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
