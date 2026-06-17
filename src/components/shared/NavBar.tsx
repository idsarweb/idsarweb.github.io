'use client';

import Link from "next/link";
import { usePathname } from "next/navigation";
import { YearSelector } from "./YearSelector";
import { RefreshButton } from "./RefreshButton";

const tabs = [
  { href: "/mapa", label: "Mapa" },
  { href: "/tabla", label: "Tabla" },
  { href: "/bracket", label: "Bracket" },
];

export function NavBar() {
  const pathname = usePathname();

  return (
    <nav className="sticky top-0 z-50 bg-pitch border-b border-gold/30 shadow-md">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center h-16 gap-8">
          <span className="font-display text-xl font-bold text-gold tracking-wide">
            Mundial Resultados
          </span>
          <div className="flex gap-1 flex-1">
            {tabs.map((tab) => {
              const active = pathname === tab.href;
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    active
                      ? "bg-gold/20 text-gold"
                      : "text-stadium/70 hover:text-stadium hover:bg-white/10"
                  }`}
                >
                  {tab.label}
                </Link>
              );
            })}
          </div>
          <YearSelector />
          <RefreshButton />
        </div>
      </div>
    </nav>
  );
}
