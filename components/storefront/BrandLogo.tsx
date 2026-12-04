"use client";

import React from "react";
import Link from "next/link";

interface BrandLogoProps {
  variant?: "full" | "compact" | "emblem-only";
  showTagline?: boolean;
  className?: string;
  theme?: "light" | "dark";
}

export function BrandLogo({
  className = "",
  theme = "light",
}: BrandLogoProps) {
  const isDark = theme === "dark";

  return (
    <Link
      href="/"
      className={`inline-flex items-center group select-none ${className}`}
      aria-label="House of Daneen Home"
    >
      <img
        src={isDark ? "/images/daneen-logo-light.png" : "/images/daneen-logo-dark.png"}
        alt="House of Daneen"
        className="h-12 sm:h-14 w-auto object-contain group-hover:opacity-90 transition-opacity"
      />
    </Link>
  );
}
