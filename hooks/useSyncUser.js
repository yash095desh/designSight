// hooks/useSyncUser.ts
import { useUser } from "@clerk/nextjs";
import { useEffect } from "react";

export default function useSyncUser() {
  const { user } = useUser();

  useEffect(() => {
    if (user) {
      const syncUser = async () => {
        try {
          await fetch("/api/user", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              id: user.id,
              name: user.fullName,
              email: user.primaryEmailAddress?.emailAddress,
            }),
          });
        } catch (error) {
          console.error("Error syncing user:", error);
        }
      };

      syncUser();
    }
  }, [user]);
}
