export function MapLegend() {
  const items = [
    { color: "#D4AF37", label: "Champion" },
    { color: "#C0C0C0", label: "Runner-up" },
    { color: "#CD7F32", label: "3rd Place" },
    { color: "#9CA3AF", label: "Participant" },
    { color: "#E5E7EB", label: "Non-participant" },
  ];

  return (
    <div className="absolute bottom-4 left-4 bg-midnight/90 border border-stadium/20 rounded-lg px-3 py-2 shadow-lg">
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
