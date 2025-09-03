import { client } from "@modelcontextprotocol/sdk/oauth";

const serverUrl = new URL("https://smithery.ai/@smithery/linear-mcp-server/mcp");

// Session storage (in-memory for now)
const sessions: Record<string, MCPOAuthClient> = {};

export function getClient(sessionId: string) {
  if (!sessions[sessionId]) {
    sessions[sessionId] = new MCPOAuthClient({
      serverUrl,
      clientId: "your-linear-client-id", // from Linear app
      clientSecret: "your-linear-client-secret",
      redirectUri: "http://localhost:3000/api/callback", // must match Linear app settings
    });
  }
  return sessions[sessionId];
}
