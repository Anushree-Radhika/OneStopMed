"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { profile, stats } from "@/lib/profile-data"

export default function ProfilePage() {
  const router = useRouter();

  return (
    <main className="mx-auto w-full px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold">Profile</h1>
        <Button onClick={() => router.push("/edit-item")}>Edit Profile</Button>
      </div>
      <div className="mt-6 rounded-lg border p-6">
        <p className="text-xl font-semibold">{profile.name}</p>
        <p className="text-muted-foreground">{profile.role}</p>
        <p className="mt-4">{profile.email}</p>
        <p>{profile.phone}</p>
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-lg border p-4">
            <p className="text-muted-foreground text-sm">{stat.label}</p>
            <p className="mt-1 text-2xl font-bold">{stat.value}</p>
          </div>
        ))}
      </div>
    </main>
  )
}
