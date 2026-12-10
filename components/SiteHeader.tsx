"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import labConfig from "@/data/lab-config.json";
import { TridentMark } from "./TridentMark";

const NAV_ITEMS = [
  { href: "/research", label: "Research" },
  { href: "/publications", label: "Publications" },
  { href: "/forecasts", label: "Forecasts" },
  { href: "/models", label: "Models" },
  { href: "/evals", label: "Evals" },
  { href: "/data", label: "Data" },
  { href: "/playground", label: "Playground" },
  { href: "/methods", label: "Methods" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${
        isHome
          ? scrolled
            ? "bg-[#171717]/88 backdrop-blur-xl py-3.5 text-[#F5F2EA]"
            : "bg-transparent py-6 text-[#F5F2EA]"
          : scrolled
          ? "bg-[#F5F2EA]/90 backdrop-blur-xl py-3.5 text-[#171717]"
          : "bg-transparent py-6 text-[#171717]"
      }`}
    >
      <div className="max-w-6xl mx-auto px-6 sm:px-10 flex items-center justify-between gap-6">
        {/* Institutional Identity */}
        <Link
          href="/"
          className="flex items-center gap-3 group transition-opacity hover:opacity-80 shrink-0"
        >
          <TridentMark
            className={`w-5 h-5 transition-transform duration-300 group-hover:scale-105 ${
              isHome ? "text-[#F5F2EA]" : "text-[#171717]"
            }`}
          />
          <div className="flex flex-col">
            <span className="font-sans text-xs tracking-[0.12em] uppercase font-medium leading-none">
              {labConfig.labName}
            </span>
            <span
              className={`font-mono text-[9px] tracking-[0.18em] uppercase mt-1 ${
                isHome ? "text-[#F5F2EA]/60" : "text-[#6E6D66]"
              }`}
            >
              {labConfig.institution}
            </span>
          </div>
        </Link>

        {/* Clean 7-Destination Research Nav — zero blocks */}
        <nav className="hidden lg:flex items-center gap-7">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative text-xs tracking-wide transition-colors duration-300 flex items-center gap-1.5 ${
                  isHome
                    ? active
                      ? "text-[#F5F2EA] font-medium"
                      : "text-[#F5F2EA]/65 hover:text-[#F5F2EA]"
                    : active
                    ? "text-[#171717] font-medium"
                    : "text-[#6E6D66] hover:text-[#171717]"
                }`}
              >
                <span
                  className={`w-1 h-1 rounded-full transition-all duration-300 ${
                    active
                      ? "bg-[#89978A] scale-100 opacity-100"
                      : "scale-0 opacity-0"
                  }`}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Compact mobile link to Research */}
        <div className="flex lg:hidden items-center gap-4 text-xs font-mono">
          <Link href="/forecasts" className="hover:opacity-75">
            Forecasts
          </Link>
          <Link href="/research" className="hover:opacity-75">
            Research
          </Link>
          <Link href="/data" className="hover:opacity-75">
            Data
          </Link>
        </div>
      </div>
    </header>
  );
}
