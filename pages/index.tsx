import { useState, useEffect } from "react";

export default function Home() {
  const [connectedAccounts, setConnectedAccounts] = useState<Record<string, string>>({});
  const [toolResponse, setToolResponse] = useState<any>(null);

  // 🔑 Inputs ke liye local state
  const [linearTeamId, setLinearTeamId] = useState("");
  const [slackChannelId, setSlackChannelId] = useState("");

  const tools = [
    { key: "gmail", name: "Gmail", authConfigId: "ac_dnBGTZAEaiat", actions: ["GMAIL_LIST_LABELS"] },
    { key: "linear", name: "Linear", authConfigId: "ac_cI6f5ezeiOGZ", actions: ["LINEAR_LIST_LINEAR_ISSUES"] },
    { key: "slack", name: "Slack", authConfigId: "ac_c62bP08pxv3k", actions: ["SLACK_LIST_ALL_SLACK_TEAM_CHANNELS_WITH_VARIOUS_FILTERS", "SLACK_LIST_SCHEDULED_MESSAGES_IN_A_CHANNEL"] }
  ];

  // 🔄 Load connected accounts from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem("connectedAccounts");
    let accounts: Record<string, string> = saved ? JSON.parse(saved) : {};
    tools.forEach((tool) => {
      const val = localStorage.getItem(tool.key);
      if (val) accounts[tool.key] = val;
    });
    setConnectedAccounts(accounts);
  }, []);

  // 💾 Sync state to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem("connectedAccounts", JSON.stringify(connectedAccounts));
    Object.entries(connectedAccounts).forEach(([key, val]) => {
      localStorage.setItem(key, val);
    });
  }, [connectedAccounts]);

  const connectTool = async (tool: { key: string; name: string; authConfigId: string }) => {
    try {
      const res = await fetch("/api/initiate-auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: "user_1234", authConfigId: tool.authConfigId }),
      });
      const data = await res.json();

      if (data.redirectUrl) {
        window.location.href = data.redirectUrl; // redirect to OAuth page
      } else if (data.connectedAccountId && !connectedAccounts[tool.key]) {
        setConnectedAccounts((prev) => ({ ...prev, [tool.key]: data.connectedAccountId }));
      }
    } catch (err) {
      console.error("Failed to initiate connection", err);
    }
  };

  const useTool = async (toolKey: string, actionName: string, inputParams?: any) => {
    const connectedAccountId = connectedAccounts[toolKey];
    if (!connectedAccountId) {
      console.warn(`Tool ${toolKey} not connected`);
      return;
    }

    try {
      const res = await fetch("/api/use-tool", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: "user_1234", actionName, inputParams, connectedAccountId }),
      });
      const data = await res.json();
      setToolResponse({ toolKey, actionName, data });
    } catch (err) {
      console.error("Failed to use tool", err);
    }
  };

  return (
    <div style={{ padding: "20px" }}>
      <h1>Connect & Use Tools</h1>

      {tools.map((tool) => {
        const isConnected = !!connectedAccounts[tool.key];

        return (
          <div key={tool.key} style={{ marginBottom: "20px" }}>
            <button
              style={{
                margin: "10px",
                padding: "10px 20px",
                backgroundColor: isConnected ? "lightgreen" : "lightgray",
              }}
              onClick={() => connectTool(tool)}
            >
              {isConnected ? `✅ Connected ${tool.name}` : `Connect ${tool.name}`}
            </button>

            {/* Gmail → fixed action */}
            {tool.key === "gmail" && (
              <button
                style={{ margin: "10px", padding: "10px 20px" }}
                disabled={!isConnected}
                onClick={() => useTool(tool.key, "GMAIL_LIST_LABELS")}
              >
                Run GMAIL_LIST_LABELS
              </button>
            )}

            {/* Linear → input + action */}
            {tool.key === "linear" && (
              <div>
                <input
                  type="text"
                  placeholder="Enter Linear teamId"
                  value={linearTeamId}
                  onChange={(e) => setLinearTeamId(e.target.value)}
                  style={{ margin: "10px", padding: "5px" }}
                />
                <button
                  style={{ margin: "10px", padding: "10px 20px" }}
                  disabled={!isConnected || !linearTeamId}
                  onClick={() => useTool(tool.key, "LINEAR_LIST_LINEAR_ISSUES", { teamId: linearTeamId })}
                >
                  Run LINEAR_LIST_LINEAR_ISSUES
                </button>
              </div>
            )}

            {/* Slack → input + actions */}
            {tool.key === "slack" && (
              <div>
                <button
                  style={{ margin: "10px", padding: "10px 20px" }}
                  disabled={!isConnected}
                  onClick={() => useTool(tool.key, "SLACK_LIST_ALL_SLACK_TEAM_CHANNELS_WITH_VARIOUS_FILTERS")}
                >
                  List Slack Channels
                </button>

                <input
                  type="text"
                  placeholder="Enter Slack channelId"
                  value={slackChannelId}
                  onChange={(e) => setSlackChannelId(e.target.value)}
                  style={{ margin: "10px", padding: "5px" }}
                />
                
                <button
                  style={{ margin: "10px", padding: "10px 20px" }}
                  disabled={!isConnected || !slackChannelId}
                  onClick={() =>
                    useTool(tool.key, "SLACK_LIST_SCHEDULED_MESSAGES_IN_A_CHANNEL", { channel_id: slackChannelId })
                  }
                >
                  Fetch Scheduled Messages
                </button>
              </div>
            )}
          </div>
        );
      })}

      {toolResponse && (
        <div style={{ marginTop: "30px", padding: "10px", background: "#000000ff", color: "white" }}>
          <h2>
            Response for {toolResponse.toolKey} / {toolResponse.actionName}:
          </h2>

          {/* ✅ Scheduled Messages ko readable list me dikhaye */}
          {toolResponse.toolKey === "slack" &&
           toolResponse.actionName === "SLACK_LIST_SCHEDULED_MESSAGES_IN_A_CHANNEL" &&
           toolResponse.data?.data?.scheduled_messages ? (
            <ul>
              {toolResponse.data.data.scheduled_messages.map((msg: any, idx: number) => (
                <li key={idx}>
                  <b>Text:</b> {msg.text} <br />
                  <b>Post At:</b> {new Date(msg.post_at * 1000).toLocaleString()}
                </li>
              ))}
            </ul>
          ) : (
            <pre>{JSON.stringify(toolResponse.data, null, 2)}</pre>
          )}
        </div>
      )}
    </div>
  );
}
