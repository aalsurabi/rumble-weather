"use client";

import React from "react";

type WeatherIconProps = {
  icon: string | null | undefined;
  condition?: string | null | undefined;
  className?: string;
};

export function WeatherIcon({ icon, condition, className = "w-12 h-12" }: WeatherIconProps) {
  // Normalize the icon name
  const name = (icon || condition || "").toLowerCase().trim();

  // 1. SUN / CLEAR DAY
  if (name.includes("clear-day") || name === "clear" || name === "sunny" || name === "sun" || name === "dry") {
    return (
      <svg className={`${className} text-amber-500 animate-spin-slow`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="4" fill="currentColor" fillOpacity="0.15" />
        <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
      </svg>
    );
  }

  // 2. MOON / CLEAR NIGHT
  if (name.includes("clear-night")) {
    return (
      <svg className={`${className} text-indigo-400 fill-indigo-500/10`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" fill="currentColor" fillOpacity="0.1" />
        <path d="M19 3v4M17 5h4" strokeWidth="1.5" className="animate-pulse-slow text-amber-200" />
        <path d="M11 5v2M10 6h2" strokeWidth="1" className="animate-pulse-slow text-white" />
      </svg>
    );
  }

  // 3. PARTLY CLOUDY DAY
  if (name.includes("partly-cloudy-day")) {
    return (
      <svg className={`${className} animate-float`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        {/* Sun peeking out */}
        <path d="M16 11a3 3 0 0 0-3-3 3 3 0 0 0-3 3" className="text-amber-500" strokeWidth="2" />
        <path d="M13 3v1.5M7.7 5.7l1.1 1.1M5.5 11h1.5M18.3 5.7l-1.1 1.1" className="text-amber-500" strokeWidth="1.5" />
        {/* Cloud */}
        <path d="M17.5 19A3.5 3.5 0 0 0 21 15.5c0-2.79-2.54-4.5-5-4.5-.42 0-.83.07-1.22.2A5 5 0 0 0 5 13c0 2.21 1.79 4 4 4h8.5Z" fill="currentColor" fillOpacity="0.15" className="text-slate-400 dark:text-slate-300" />
      </svg>
    );
  }

  // 4. PARTLY CLOUDY NIGHT
  if (name.includes("partly-cloudy-night")) {
    return (
      <svg className={`${className} animate-float`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        {/* Moon peeking out */}
        <path d="M14 9a4 4 0 0 0 4 4 4 4 0 0 0-1-3 4 4 0 0 0-3-1Z" className="text-indigo-400 fill-indigo-400/10" strokeWidth="1.5" />
        {/* Cloud */}
        <path d="M17.5 19A3.5 3.5 0 0 0 21 15.5c0-2.79-2.54-4.5-5-4.5-.42 0-.83.07-1.22.2A5 5 0 0 0 5 13c0 2.21 1.79 4 4 4h8.5Z" fill="currentColor" fillOpacity="0.15" className="text-slate-400 dark:text-slate-500" />
      </svg>
    );
  }

  // 5. THUNDERSTORM / THUNDER-RAIN
  if (name.includes("thunder") || name.includes("lightning") || name === "gewitter") {
    return (
      <svg className={`${className} animate-float text-slate-500 dark:text-slate-400`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17.5 18A3.5 3.5 0 0 0 21 14.5c0-2.79-2.54-4.5-5-4.5-.42 0-.83.07-1.22.2A5 5 0 0 0 5 12c0 2.21 1.79 4 4 4h8.5Z" fill="currentColor" fillOpacity="0.2" />
        {/* Lightning bolt */}
        <path d="m11 15-2 4h4l-2 4" className="text-yellow-400 fill-yellow-400/20 animate-lightning" strokeWidth="2" />
        {/* Rain drop */}
        <path d="M7 16v1M15 16v1" className="text-blue-400 animate-rain-2" strokeWidth="2" />
      </svg>
    );
  }

  // 6. RAIN
  if (name.includes("rain") || name.includes("shower") || name === "regen") {
    return (
      <svg className={`${className} animate-float text-slate-400 dark:text-slate-300`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17.5 16A3.5 3.5 0 0 0 21 12.5c0-2.79-2.54-4.5-5-4.5-.42 0-.83.07-1.22.2A5 5 0 0 0 5 10c0 2.21 1.79 4 4 4h8.5Z" fill="currentColor" fillOpacity="0.15" />
        {/* Rain Drops */}
        <path d="M8 15v3" className="text-blue-400 dark:text-blue-300 animate-rain-1" strokeWidth="2" />
        <path d="M12 17v3" className="text-blue-400 dark:text-blue-300 animate-rain-2" strokeWidth="2" />
        <path d="M16 15v3" className="text-blue-400 dark:text-blue-300 animate-rain-3" strokeWidth="2" />
      </svg>
    );
  }

  // 7. SNOW
  if (name.includes("snow") || name === "schnee") {
    return (
      <svg className={`${className} animate-float text-slate-300 dark:text-slate-400`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17.5 16A3.5 3.5 0 0 0 21 12.5c0-2.79-2.54-4.5-5-4.5-.42 0-.83.07-1.22.2A5 5 0 0 0 5 10c0 2.21 1.79 4 4 4h8.5Z" fill="currentColor" fillOpacity="0.1" />
        {/* Snowflake items */}
        <circle cx="8" cy="16" r="0.75" className="text-blue-200 fill-blue-200 animate-snow-1" />
        <circle cx="12" cy="18" r="0.75" className="text-blue-200 fill-blue-200 animate-snow-2" />
        <circle cx="16" cy="16" r="0.75" className="text-blue-200 fill-blue-200 animate-snow-3" />
      </svg>
    );
  }

  // 8. SLEET / HAIL
  if (name.includes("sleet") || name.includes("hail") || name === "graupel") {
    return (
      <svg className={`${className} animate-float text-slate-400`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17.5 16A3.5 3.5 0 0 0 21 12.5c0-2.79-2.54-4.5-5-4.5-.42 0-.83.07-1.22.2A5 5 0 0 0 5 10c0 2.21 1.79 4 4 4h8.5Z" fill="currentColor" fillOpacity="0.1" />
        {/* Rain + Snow Mix */}
        <path d="M8 15v2" className="text-blue-400 animate-rain-1" strokeWidth="1.5" />
        <circle cx="12" cy="17" r="0.75" className="text-blue-100 fill-blue-100 animate-snow-2" />
        <path d="M16 15v2" className="text-blue-400 animate-rain-3" strokeWidth="1.5" />
      </svg>
    );
  }

  // 9. FOG / MIST / HAZY
  if (name.includes("fog") || name.includes("mist") || name.includes("haze") || name === "nebel") {
    return (
      <svg className={`${className} text-slate-400`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        {/* Fog lines */}
        <path d="M4 10h16" className="animate-fog text-slate-400" strokeWidth="2" />
        <path d="M6 14h12" className="animate-wind text-slate-300" strokeWidth="2" />
        <path d="M5 18h14" className="animate-fog text-slate-400" strokeWidth="2" />
        <path d="M10 6h4" className="text-slate-500" strokeWidth="1.5" />
      </svg>
    );
  }

  // 10. WIND / WINDY
  if (name.includes("wind") || name === "windig") {
    return (
      <svg className={`${className} text-slate-400`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9.59 4.59A2 2 0 1 1 11 8H2M12.59 9.59A2 2 0 1 1 14 13H2M7.59 14.59A2 2 0 1 1 9 18H2" className="animate-wind" />
      </svg>
    );
  }

  // 11. CLOUDY (Default cloud)
  // If the icon is just "cloudy" or falls through
  return (
    <svg className={`${className} text-slate-400 dark:text-slate-300 animate-float`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.5 19A3.5 3.5 0 0 0 21 15.5c0-2.79-2.54-4.5-5-4.5-.42 0-.83.07-1.22.2A5 5 0 0 0 5 13c0 2.21 1.79 4 4 4h8.5Z" fill="currentColor" fillOpacity="0.15" />
    </svg>
  );
}

// Map weather icons/conditions to elegant visual themes (gradient backgrounds, borders, text, ambient glows)
export function getWeatherTheme(icon: string | null | undefined, condition: string | null | undefined) {
  const name = (icon || condition || "").toLowerCase().trim();

  // Clear / Sunny
  if (name.includes("clear-day") || name === "clear" || name === "sunny" || name === "sun" || name === "dry") {
    return {
      cardBg: "bg-gradient-to-br from-amber-500/10 via-yellow-500/5 to-transparent border-amber-500/20 dark:from-amber-500/20 dark:via-yellow-500/5 dark:to-transparent dark:border-amber-500/30",
      accentBg: "bg-amber-500/10 dark:bg-amber-500/20",
      accentText: "text-amber-600 dark:text-amber-400",
      iconGlow: "shadow-[0_0_40px_-5px_rgba(245,158,11,0.25)]",
      conditionLabel: "Sonnig",
      badgeColor: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
    };
  }

  // Clear Night
  if (name.includes("clear-night")) {
    return {
      cardBg: "bg-gradient-to-br from-indigo-500/10 via-indigo-900/5 to-transparent border-indigo-500/20 dark:from-indigo-500/20 dark:via-indigo-900/5 dark:to-transparent dark:border-indigo-500/30",
      accentBg: "bg-indigo-500/10 dark:bg-indigo-500/20",
      accentText: "text-indigo-600 dark:text-indigo-400",
      iconGlow: "shadow-[0_0_40px_-5px_rgba(99,102,241,0.25)]",
      conditionLabel: "Klar",
      badgeColor: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-300",
    };
  }

  // Partly Cloudy Day / Night
  if (name.includes("partly-cloudy")) {
    return {
      cardBg: "bg-gradient-to-br from-sky-500/10 via-slate-500/5 to-transparent border-sky-500/20 dark:from-sky-500/15 dark:via-slate-500/5 dark:to-transparent dark:border-sky-500/25",
      accentBg: "bg-sky-500/10 dark:bg-sky-500/20",
      accentText: "text-sky-600 dark:text-sky-400",
      iconGlow: "shadow-[0_0_40px_-5px_rgba(14,165,233,0.15)]",
      conditionLabel: "Leicht bewölkt",
      badgeColor: "bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-300",
    };
  }

  // Rain / Sleet / Thunderstorm
  if (name.includes("rain") || name.includes("shower") || name.includes("thunder") || name.includes("lightning") || name === "regen" || name === "gewitter") {
    const isThunder = name.includes("thunder") || name.includes("lightning") || name === "gewitter";
    return {
      cardBg: "bg-gradient-to-br from-blue-500/10 via-slate-700/5 to-transparent border-blue-500/20 dark:from-blue-500/15 dark:via-slate-700/5 dark:to-transparent dark:border-blue-500/25",
      accentBg: "bg-blue-500/10 dark:bg-blue-500/20",
      accentText: "text-blue-600 dark:text-blue-400",
      iconGlow: "shadow-[0_0_40px_-5px_rgba(59,130,246,0.2)]",
      conditionLabel: isThunder ? "Gewitter" : "Regnerisch",
      badgeColor: isThunder 
        ? "bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300"
        : "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300",
    };
  }

  // Snow
  if (name.includes("snow") || name === "schnee") {
    return {
      cardBg: "bg-gradient-to-br from-indigo-100/30 via-slate-100/10 to-transparent border-slate-300 dark:from-indigo-500/10 dark:via-slate-500/5 dark:to-transparent dark:border-slate-500/25",
      accentBg: "bg-blue-500/10 dark:bg-blue-500/20",
      accentText: "text-blue-500 dark:text-blue-300",
      iconGlow: "shadow-[0_0_40px_-5px_rgba(203,213,225,0.25)]",
      conditionLabel: "Schneefall",
      badgeColor: "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300",
    };
  }

  // Fog
  if (name.includes("fog") || name.includes("mist") || name.includes("haze") || name === "nebel") {
    return {
      cardBg: "bg-gradient-to-br from-zinc-500/10 via-slate-500/5 to-transparent border-zinc-500/20 dark:from-zinc-500/15 dark:via-slate-500/5 dark:to-transparent dark:border-zinc-500/25",
      accentBg: "bg-zinc-500/10 dark:bg-zinc-500/20",
      accentText: "text-zinc-600 dark:text-zinc-400",
      iconGlow: "shadow-[0_0_40px_-5px_rgba(113,113,122,0.15)]",
      conditionLabel: "Nebel",
      badgeColor: "bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-300",
    };
  }

  // Wind
  if (name.includes("wind") || name === "windig") {
    return {
      cardBg: "bg-gradient-to-br from-teal-500/10 via-slate-500/5 to-transparent border-teal-500/20 dark:from-teal-500/15 dark:via-slate-500/5 dark:to-transparent dark:border-teal-500/25",
      accentBg: "bg-teal-500/10 dark:bg-teal-500/20",
      accentText: "text-teal-600 dark:text-teal-400",
      iconGlow: "shadow-[0_0_40px_-5px_rgba(20,184,166,0.15)]",
      conditionLabel: "Stürmisch",
      badgeColor: "bg-teal-100 text-teal-800 dark:bg-teal-900/40 dark:text-teal-300",
    };
  }

  // Cloudy (Default fallback)
  return {
    cardBg: "bg-gradient-to-br from-slate-500/10 via-slate-700/5 to-transparent border-slate-200 dark:from-slate-500/10 dark:via-slate-700/5 dark:to-transparent dark:border-slate-800",
    accentBg: "bg-slate-500/10 dark:bg-slate-500/20",
    accentText: "text-slate-600 dark:text-slate-400",
    iconGlow: "shadow-[0_0_40px_-5px_rgba(148,163,184,0.15)]",
    conditionLabel: condition ? condition.charAt(0).toUpperCase() + condition.slice(1) : "Bewölkt",
    badgeColor: "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300",
  };
}
