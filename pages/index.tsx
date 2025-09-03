import { useState } from 'react';

export default function Home() {
  const tools = [
    { name: 'Gmail', authConfigId: 'ac_dnBGTZAEaiat' },
    { name: 'GitHub', authConfigId: 'ac_HXyG2HAgGwrB' }
  ];

  const connectTool = async (tool: { name: string; authConfigId: string }) => {
    try {
      const res = await fetch('/api/initiate-auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: 'user_1234', authConfigId: tool.authConfigId }),
      });
      const data = await res.json();
      if (data.redirectUrl) {
        window.location.href = data.redirectUrl;
      }
    } catch (err) {
      console.error(err);
      alert('Failed to initiate connection');
    }
  };

  return (
    <div style={{ padding: '20px' }}>
      <h1>Connect Your Tool</h1>
      {tools.map((tool) => (
        <button
          key={tool.authConfigId}
          style={{ margin: '10px', padding: '10px 20px' }}
          onClick={() => connectTool(tool)}
        >
          Connect {tool.name}
        </button>
      ))}
    </div>
  );
}
