"use client";

import { useEffect, useState } from "react";
import { observeAuth, type AuthUser } from "@/lib/firebase";
import { signOut } from "@/lib/auth";
import { Navbar } from "@/components/ui/navbar";

export function NavbarWrapper() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => observeAuth((currentUser) => {
    setUser(currentUser);
    setLoading(false);
  }), []);

  if (loading) {
    // You could return a skeleton here if preferred
    return null;
  }

  return <Navbar user={user} signOut={async () => { await signOut(); }} />;
}
