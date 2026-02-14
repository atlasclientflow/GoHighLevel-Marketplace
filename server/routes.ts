
import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import axios from "axios";

// Environment variables
const GHL_CLIENT_ID = process.env.GHL_CLIENT_ID;
const GHL_CLIENT_SECRET = process.env.GHL_CLIENT_SECRET;
const GHL_REDIRECT_URI = process.env.GHL_REDIRECT_URI; // https://app.beatapp.io/ghl/oauth/callback (or similar)
const WAFEQ_BASE_URL = process.env.WAFEQ_BASE_URL || "https://api.wafeq.com/v1";

// Constants
const CLOSED_WON_STATUS = ["won", "closed won"]; // Normalize status checks

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // ==========================================
  // GHL OAuth Callback
  // ==========================================
  app.get(api.ghl.oauthCallback.path, async (req, res) => {
    try {
      const { code } = api.ghl.oauthCallback.input.parse(req.query);
      
      // Exchange code for tokens
      const tokenResponse = await axios.post(
        "https://services.leadconnectorhq.com/oauth/token",
        new URLSearchParams({
          client_id: GHL_CLIENT_ID || "",
          client_secret: GHL_CLIENT_SECRET || "",
          grant_type: "authorization_code",
          code,
          redirect_uri: GHL_REDIRECT_URI || "",
          user_type: "Location"
        }).toString(),
        {
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
        }
      );

      const { access_token, refresh_token, locationId, expires_in } = tokenResponse.data;

      if (!locationId) {
        throw new Error("No locationId returned from GHL OAuth");
      }

      // Store tokens
      await storage.createConnection({
        ghlLocationId: locationId,
        ghlAccessToken: access_token,
        ghlRefreshToken: refresh_token,
        ghlTokenExpiresAt: new Date(Date.now() + expires_in * 1000),
      });

      await storage.logAction({
        ghlLocationId: locationId,
        action: "oauth_connected",
        status: "success",
        details: { message: "Connected successfully" }
      });

      res.send(`
        <html>
          <body style="font-family: sans-serif; text-align: center; padding: 50px;">
            <h1 style="color: green;">Connected Successfully!</h1>
            <p>Your GoHighLevel location (${locationId}) is now connected.</p>
            <p>You can close this window.</p>
          </body>
        </html>
      `);

    } catch (err: any) {
      console.error("OAuth Error:", err.response?.data || err.message);
      
      await storage.logAction({
        action: "oauth_error",
        status: "error",
        details: { error: err.message, response: err.response?.data }
      });

      res.status(400).json({ message: "OAuth failed. Check logs." });
    }
  });

  // ==========================================
  // Wafeq External Auth (Called by GHL)
  // ==========================================
  app.post(api.wafeq.externalAuth.path, async (req, res) => {
    try {
      const { locationId, wafeqApiKey, wafeqOrgId } = api.wafeq.externalAuth.input.parse(req.body);

      // Verify connection exists (it should from OAuth)
      let connection = await storage.getConnection(locationId);
      
      if (!connection) {
         // It's possible External Auth happens before OAuth in some flows, or we just create a placeholder
         // But typically OAuth happens first. We'll upsert just in case.
         // NOTE: We can't do full functionality without GHL tokens, but we can store Wafeq creds.
         // For now, let's assume we need to upsert.
      }

      // Update with Wafeq Credentials
      // We use createConnection with onConflictDoUpdate in storage implementation, 
      // but here we might need to handle the case where we don't have GHL tokens yet if creating fresh.
      // However, schema says ghl tokens are not null. 
      // Assumption: OAuth is done first. If not, we'd fail validation.
      // Let's assume we update existing connection.
      
      if (connection) {
        await storage.updateConnection(locationId, {
            wafeqApiKey,
            wafeqOrgId
        });
      } else {
        // Fallback: If for some reason connection doesn't exist, we can't create it without GHL tokens (schema restriction)
        // In a real app, we might make GHL tokens optional or handle this flow differently.
        // For MVP, we'll return error if not connected to GHL first.
        return res.status(400).json({ message: "Please install the app in GoHighLevel first." });
      }

      await storage.logAction({
        ghlLocationId: locationId,
        action: "wafeq_auth_connected",
        status: "success",
        details: { message: "Wafeq credentials saved" }
      });

      res.json({ success: true });

    } catch (err: any) {
      console.error("Wafeq Auth Error:", err);
      res.status(400).json({ message: "Failed to save Wafeq credentials" });
    }
  });

  // ==========================================
  // GHL Webhook (Opportunity Update)
  // ==========================================
  app.post(api.ghl.webhook.path, async (req, res) => {
    // Immediate acknowledgment
    res.json({ received: true });

    // Process asynchronously
    (async () => {
      try {
        const payload = req.body;
        const { locationId, id: opportunityId, contact_id: contactId, status } = payload;
        
        console.log(`Webhook received for loc: ${locationId}, status: ${status}`);

        // 1. Check if Closed Won
        const isWon = status && CLOSED_WON_STATUS.includes(status.toLowerCase());
        if (!isWon) {
            return; // Ignore
        }

        if (!locationId || !opportunityId || !contactId) {
            console.error("Missing fields in webhook payload");
            return;
        }

        // 2. Get Connection
        const connection = await storage.getConnection(locationId);
        if (!connection || !connection.wafeqApiKey) {
            console.error(`No active connection or Wafeq key for location ${locationId}`);
            return;
        }

        // 3. Refresh Token if needed
        let accessToken = connection.ghlAccessToken;
        if (connection.ghlTokenExpiresAt && new Date() > connection.ghlTokenExpiresAt) {
            console.log("Token expired, refreshing...");
            accessToken = await refreshGhlToken(connection);
        }

        // 4. Fetch Opportunity & Contact details from GHL
        const [opportunity, contact] = await Promise.all([
            fetchGhlOpportunity(accessToken, opportunityId),
            fetchGhlContact(accessToken, contactId)
        ]);

        if (!opportunity || !contact) {
             throw new Error("Failed to fetch data from GHL");
        }

        // 5. Create Invoice in Wafeq
        const invoiceId = await createInvoiceInWafeq(connection, contact, opportunity);
        
        // 6. Log success
        await storage.logAction({
            ghlLocationId: locationId,
            action: "invoice_created",
            status: "success",
            details: { invoiceId, opportunityId }
        });

        console.log(`Invoice ${invoiceId} created successfully for Opportunity ${opportunityId}`);

      } catch (err: any) {
        console.error("Webhook Processing Error:", err.message);
        // Log error to DB (omitted for brevity, but recommended)
      }
    })();
  });

  // ==========================================
  // Internal Status Endpoint
  // ==========================================
  app.get(api.internal.status.path, async (req, res) => {
    const { locationId } = req.params;
    const connection = await storage.getConnection(locationId);
    
    if (!connection) {
        return res.status(404).json({ message: "Connection not found" });
    }

    res.json({
        isGhlConnected: !!connection.ghlAccessToken,
        isWafeqConnected: !!connection.wafeqApiKey,
        locationId
    });
  });

  return httpServer;
}

// ==========================================
// HELPERS
// ==========================================

async function refreshGhlToken(connection: any): Promise<string> {
    try {
        const response = await axios.post(
            "https://services.leadconnectorhq.com/oauth/token",
            new URLSearchParams({
                client_id: GHL_CLIENT_ID || "",
                client_secret: GHL_CLIENT_SECRET || "",
                grant_type: "refresh_token",
                refresh_token: connection.ghlRefreshToken,
                user_type: "Location"
            }).toString(),
            { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
        );

        const { access_token, refresh_token, expires_in } = response.data;

        // Update DB
        await storage.updateConnection(connection.ghlLocationId, {
            ghlAccessToken: access_token,
            ghlRefreshToken: refresh_token,
            ghlTokenExpiresAt: new Date(Date.now() + expires_in * 1000)
        });

        return access_token;
    } catch (err) {
        console.error("Token Refresh Failed:", err);
        throw err;
    }
}

async function fetchGhlOpportunity(accessToken: string, opportunityId: string) {
    try {
        const res = await axios.get(`https://services.leadconnectorhq.com/opportunities/${opportunityId}`, {
            headers: { Authorization: `Bearer ${accessToken}`, Version: "2021-07-28" }
        });
        return res.data.opportunity;
    } catch (err) {
        console.error("Fetch Opportunity Failed:", err);
        return null;
    }
}

async function fetchGhlContact(accessToken: string, contactId: string) {
    try {
        const res = await axios.get(`https://services.leadconnectorhq.com/contacts/${contactId}`, {
            headers: { Authorization: `Bearer ${accessToken}`, Version: "2021-07-28" }
        });
        return res.data.contact;
    } catch (err) {
        console.error("Fetch Contact Failed:", err);
        return null;
    }
}

async function createInvoiceInWafeq(connection: any, contact: any, opportunity: any) {
    // Construct Payload
    // Note: This is a simplified payload based on typical accounting API structures.
    // Wafeq might require specific fields like customer ID (search or create).
    // For MVP, we'll try to create an invoice directly with contact info if supported,
    // or assume we might need to create a contact first (simplified here).
    
    const lineItem = {
        description: opportunity.name || "Service",
        quantity: 1,
        unit_price: opportunity.monetaryValue || 0,
        // tax_rate: ... (optional)
    };

    const invoiceDate = new Date().toISOString().split('T')[0]; // YYYY-MM-DD

    const payload = {
        reference: opportunity.id, // Good for tracking
        date: invoiceDate,
        due_date: invoiceDate, 
        currency: "SAR", // Defaulting to SAR as per prompt example
        line_items: [lineItem],
        customer: {
            name: `${contact.firstName || ""} ${contact.lastName || ""}`.trim() || contact.email,
            email: contact.email,
            phone: contact.phone,
        }
    };

    if (connection.wafeqOrgId) {
        (payload as any).organization_id = connection.wafeqOrgId;
    }

    try {
        // Create Invoice
        // Check Wafeq docs for exact endpoint. Prompt said: POST /v1/invoices
        const res = await axios.post(`${WAFEQ_BASE_URL}/invoices`, payload, {
            headers: { 
                Authorization: `Bearer ${connection.wafeqApiKey}`,
                "Content-Type": "application/json"
            }
        });
        
        return res.data.id;
    } catch (err: any) {
        console.error("Wafeq Create Invoice Error:", err.response?.data || err.message);
        throw new Error("Failed to create invoice in Wafeq");
    }
}
