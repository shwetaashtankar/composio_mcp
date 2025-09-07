// pages/auth/callback.tsx
import { useEffect } from "react";
import { useRouter } from "next/router";

export default function Callback() {
  const router = useRouter();

  useEffect(() => {
    if (router.isReady) {
      const { status, connectedAccountId, appName } = router.query;

      if (status === "success" && connectedAccountId) {
        // ✅ save account in localStorage
        localStorage.setItem(appName as string, connectedAccountId as string);

        alert(`✅ Connected to ${appName} (Account ID: ${connectedAccountId})`);
        router.push("/"); // redirect back to home
      } else {
        alert("❌ Failed to connect account");
        router.push("/");
      }
    }
  }, [router]);

  return <p>Connecting your account...</p>;
}
