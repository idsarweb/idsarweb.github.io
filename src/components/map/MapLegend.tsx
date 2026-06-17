export function MapLegend() {
  const items = [
    { color: "#FFD700", label: "Champion" },
    { color: "#C0C0C0", label: "Runner-up" },
    { color: "#CD7F32", label: "3rd Place" },
    { color: "#C8102E", label: "4th Place" },
    { color: "#F59E0B", label: "Quarter-finals" },
    { color: "#3B82F6", label: "Round of 16" },
    { color: "#06B6D4", label: "Round of 32" },
    { color: "#6B7280", label: "Group Stage" },
    { color: "#E5E7EB", label: "TBD / Non-participant" },
  ];

  return (
    <div className="absolute top-4 left-4 bg-midnight/90 border border-stadium/20 rounded-lg px-3 py-2 shadow-lg z-10">
      <div className="flex flex-col gap-1.5">
        {items.map((item) => (
          <div key={item.label} className="flex items-center gap-2 text-xs text-stadium/90">
            <span
              className="inline-block w-3 h-3 rounded-sm"
              style={{ backgroundColor: item.color }}
            />
            {item.label}
          </div>
        ))}
      </div>
    </div>
  );
}
