
import { pgTable, text, serial, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// === TABLE DEFINITIONS ===

// Stores the connection details for each GHL Location (Sub-account)
export const connections = pgTable("connections", {
  id: serial("id").primaryKey(),
  ghlLocationId: text("ghl_location_id").notNull().unique(),
  
  // GoHighLevel Credentials
  ghlAccessToken: text("ghl_access_token").notNull(),
  ghlRefreshToken: text("ghl_refresh_token").notNull(),
  ghlTokenExpiresAt: timestamp("ghl_token_expires_at"), // Optional: to track expiry
  
  // Wafeq Credentials
  wafeqApiKey: text("wafeq_api_key"),
  wafeqOrgId: text("wafeq_org_id"), // Some API calls might need this
  
  // Metadata
  status: text("status").default("active"), // active, disconnected
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Logs for auditing actions (Optional but good for debugging)
export const logs = pgTable("logs", {
  id: serial("id").primaryKey(),
  ghlLocationId: text("ghl_location_id"),
  action: text("action").notNull(), // e.g., "invoice_created", "webhook_received"
  details: jsonb("details"), // Store payload or error message
  status: text("status"), // success, error
  createdAt: timestamp("created_at").defaultNow(),
});

// === SCHEMAS ===

export const insertConnectionSchema = createInsertSchema(connections);
export const insertLogSchema = createInsertSchema(logs);

// === EXPLICIT API TYPES ===

export type Connection = typeof connections.$inferSelect;
export type InsertConnection = z.infer<typeof insertConnectionSchema>;

// Request types
export type CreateConnectionRequest = InsertConnection;
export type UpdateConnectionRequest = Partial<InsertConnection>;

// Wafeq External Auth Payload (from GHL)
export const wafeqAuthSchema = z.object({
  locationId: z.string(),
  wafeqApiKey: z.string(),
  wafeqOrgId: z.string().optional(),
});
export type WafeqAuthRequest = z.infer<typeof wafeqAuthSchema>;

// GHL Webhook Payload (Simplified for relevant fields)
export const ghlWebhookSchema = z.object({
  type: z.string().optional(), // "OpportunityStageUpdate" etc
  locationId: z.string(),
  id: z.string().optional(), // Opportunity ID
  contact_id: z.string().optional(),
  status: z.string().optional(), // "won", "open", etc.
  pipelineStageId: z.string().optional(),
  // Add other fields as loosely typed or specific as needed
}).passthrough(); // Allow other fields

export type GhlWebhookRequest = z.infer<typeof ghlWebhookSchema>;

// Response types
export interface ConnectionStatusResponse {
  isGhlConnected: boolean;
  isWafeqConnected: boolean;
  locationId?: string;
}
