import type { NextApiRequest, NextApiResponse } from "next";
import { Composio } from "@composio/core";

const composio = new Composio({ apiKey: process.env.COMPOSIO_API_KEY! });

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const { requestId } = req.body;
    console.log("🟢 API received requestId:", requestId);

    if (!requestId) {
      return res.status(400).json({ error: "Missing requestId" });
    }

    const connectedAccount = await composio.connectedAccounts.waitForConnection(requestId);
    console.log("✅ Connected account:", connectedAccount);

    res.status(200).json({ success: true, ...connectedAccount });
  } catch (err) {
    console.error("❌ Error in wait-for-connection:", err);
    res.status(500).json({ success: false, error: "Failed to wait for connection" });
  }
}
