import DropdownWithFilterByPriority from "@/components/creative-tim/blocks/dropdown-with-filter-by-priority"

export default function Page() {
  return (
    <DropdownWithFilterByPriority
      options={[
        { label: "All Priorities" },
        { label: "Urgent" },
        { label: "High" },
        { label: "Normal" },
        { label: "Low" },
      ]}
    />
  )
}
