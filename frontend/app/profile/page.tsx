"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { API_BASE_URL } from "@/lib/api";

export default function ProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<{ firstName: string; lastName: string; email: string; phone: string } | null>(null);

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/auth/me`, { credentials: "include" })
      .then((response) => response.ok ? response.json() : null)
      .then((account) => account && setProfile(account))
  }, []);

  return (
    <main className="mx-auto w-full px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold">Profile</h1>
        <div className="flex flex-wrap gap-3">
          <Button variant="outline" onClick={() => router.push("/admin-portal")}>Admin Portal</Button>
          <Button onClick={() => router.push("/edit-item")}>Edit Profile</Button>
        </div>
      </div>
      {profile ? (
        <div className="mt-6 rounded-lg border p-6">
          <p className="text-xl font-semibold">{profile.firstName} {profile.lastName}</p>
          <p className="text-muted-foreground">Customer</p>
          <p className="mt-4">{profile.email}</p>
          <p>{profile.phone}</p>
        </div>
      ) : (
        <p className="mt-6 text-muted-foreground">Sign in to view your profile.</p>
      )}
    </main>
  )
}
