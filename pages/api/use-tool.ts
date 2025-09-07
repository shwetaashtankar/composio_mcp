import type { NextApiRequest, NextApiResponse } from "next";
import { Composio } from "@composio/core";

const composio = new Composio({ apiKey: process.env.COMPOSIO_API_KEY! });

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const { actionName, connectedAccountId, inputParams } = req.body;

    if (!actionName || !connectedAccountId) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const result = await composio.tools.execute(actionName, {
      userId: "user_1234",
      connectedAccountId,          // ✅ important for connected OAuth accounts
      arguments: inputParams || {}, // ✅ parameters go here
    });

    res.status(200).json(result);
  } catch (error) {
    console.error("❌ Composio execute error:", error);
    res.status(500).json({ error: "Failed to execute tool", details: error });
  }
}
