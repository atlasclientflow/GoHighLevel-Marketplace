
import { db } from "./db";
import {
  connections,
  logs,
  type Connection,
  type InsertConnection,
  type UpdateConnectionRequest,
  type InsertLogSchema
} from "@shared/schema";
import { eq } from "drizzle-orm";

export interface IStorage {
  // Connection CRUD
  getConnection(locationId: string): Promise<Connection | undefined>;
  createConnection(connection: InsertConnection): Promise<Connection>;
  updateConnection(locationId: string, updates: UpdateConnectionRequest): Promise<Connection>;
  deleteConnection(locationId: string): Promise<void>;
  
  // Logging
  logAction(log: typeof logs.$inferInsert): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getConnection(locationId: string): Promise<Connection | undefined> {
    const [connection] = await db
      .select()
      .from(connections)
      .where(eq(connections.ghlLocationId, locationId));
    return connection;
  }

  async createConnection(connection: InsertConnection): Promise<Connection> {
    const [newConnection] = await db
      .insert(connections)
      .values(connection)
      .onConflictDoUpdate({
        target: connections.ghlLocationId,
        set: connection, // Upsert if exists
      })
      .returning();
    return newConnection;
  }

  async updateConnection(locationId: string, updates: UpdateConnectionRequest): Promise<Connection> {
    const [updated] = await db
      .update(connections)
      .set(updates)
      .where(eq(connections.ghlLocationId, locationId))
      .returning();
      
    if (!updated) {
        throw new Error(`Connection not found for location ${locationId}`);
    }
    return updated;
  }

  async deleteConnection(locationId: string): Promise<void> {
    await db
      .delete(connections)
      .where(eq(connections.ghlLocationId, locationId));
  }
  
  async logAction(log: typeof logs.$inferInsert): Promise<void> {
      await db.insert(logs).values(log);
  }
}

export const storage = new DatabaseStorage();
