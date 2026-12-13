export type Profile = { name: string; role: string; email: string; phone: string; avatar?: string }
export type Stat = { label: string; value: string; change: number; icon: "earnings" | "projects" | "apps" | "workshops" }

export const profile: Profile = {
  name: "Alex Morgan",
  role: "Product Designer",
  email: "alex@example.com",
  phone: "+1 (555) 010-2030",
}

export const stats: Stat[] = [
  { label: "Earnings", value: "$12,400", change: 12, icon: "earnings" },
  { label: "Projects", value: "24", change: 8, icon: "projects" },
  { label: "Apps", value: "7", change: 3, icon: "apps" },
  { label: "Workshops", value: "5", change: -2, icon: "workshops" },
]
