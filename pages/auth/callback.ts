import { useEffect } from 'react';
import { useRouter } from 'next/router';
import { Composio } from '@composio/core';

const composio = new Composio({ apiKey: process.env.COMPOSIO_API_KEY! });

export default function Callback() {
  const router = useRouter();
  const { requestId } = router.query;

  useEffect(() => {
    if (!requestId) return;

    const fetchConnection = async () => {
      try {
        const connectedAccount = await composio.connectedAccounts.waitForConnection(requestId as string);
        console.log('Connection established:', connectedAccount);
        alert(`Connected successfully to ${connectedAccount.toolkit}`);
        router.push('/');
      } catch (err) {
        console.error(err);
        alert('Failed to connect account');
      }
    };

    fetchConnection();
  }, [requestId]);

  return `<h1>Connecting your account...</h1>`;
}
