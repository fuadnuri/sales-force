"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function AdminLogoutButton() {
  const router = useRouter();
  const [error, setError] = useState("");

  async function logout() {
    setError("");
    try {
      const response = await fetch("/api/admin/session", { method: "DELETE" });
      if (!response.ok) {
        setError("Could not sign out. Please try again.");
        return;
      }
      router.replace("/admin/login");
      router.refresh();
    } catch (requestError) {
      console.error("Could not send admin sign-out request.", requestError);
      setError("Could not sign out. Please try again.");
    }
  }

  return (
    <div className="admin-logout-control">
      <button className="button button-outline" type="button" onClick={logout}>Sign out</button>
      {error && <span className="admin-auth-error" role="alert">{error}</span>}
    </div>
  );
}
