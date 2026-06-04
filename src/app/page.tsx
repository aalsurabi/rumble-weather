"use client";

import { useEffect, useState } from "react";

import { fetchWeatherForLocation } from "./actions";
import { WeatherIcon, getWeatherTheme } from "./components/WeatherIcon";

type WeatherResult = {
  location: {
    name: string;
    lat: number;
    lon: number;
  };
  source: {
    station_name: string | null;
    distance?: number;
  } | null;
  weather: {
    temperature?: number;
    relative_humidity?: number;
    wind_speed?: number;
    condition?: string;
    icon?: string;
    timestamp?: string;
  } | null;
  hourly: {
    timestamp: string;
    temperature?: number | null;
    condition?: string | null;
    icon?: string | null;
  }[];
  daily: {
    date: string;
    minTemp?: number | null;
    maxTemp?: number | null;
    condition?: string | null;
    icon?: string | null;
  }[];
};

type FavoriteLocation = {
  label: string;
  query: string;
};

const FAVORITES_STORAGE_KEY = "rumble-weather:favorites";
const THEME_STORAGE_KEY = "rumble-weather:theme";

export default function Home() {
  const [query, setQuery] = useState("");
  const [weatherData, setWeatherData] = useState<WeatherResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [favorites, setFavorites] = useState<FavoriteLocation[]>([]);
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (!stored) {
      return;
    }

    try {
      const parsed = JSON.parse(stored) as FavoriteLocation[];
      if (Array.isArray(parsed)) {
        setFavorites(parsed);
      }
    } catch (error) {
      console.error(error);
    }
  }, []);

  useEffect(() => {
    const storedTheme = localStorage.getItem(THEME_STORAGE_KEY);
    if (storedTheme === "dark") {
      setIsDarkMode(true);
      return;
    }

    if (storedTheme === "light") {
      setIsDarkMode(false);
      return;
    }

    setIsDarkMode(window.matchMedia("(prefers-color-scheme: dark)").matches);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (isDarkMode) {
      root.classList.add("dark");
      localStorage.setItem(THEME_STORAGE_KEY, "dark");
    } else {
      root.classList.remove("dark");
      localStorage.setItem(THEME_STORAGE_KEY, "light");
    }
  }, [isDarkMode]);

  useEffect(() => {
    localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
  }, [favorites]);

  const runSearch = async (value: string) => {
    const trimmedQuery = value.trim();
    if (!trimmedQuery) {
      setErrorMessage("Bitte gib einen Ort oder eine PLZ ein.");
      setWeatherData(null);
      return;
    }

    setQuery(value);
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const result = await fetchWeatherForLocation(trimmedQuery);
      setWeatherData(result);
    } catch (error) {
      console.error(error);
      setWeatherData(null);
      setErrorMessage("Wetterdaten konnten nicht geladen werden.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = async () => {
    await runSearch(query);
  };

  const handleAddFavorite = () => {
    if (!weatherData) {
      return;
    }

    const label = weatherData.location.name;
    const queryValue = query.trim();
    if (!queryValue) {
      return;
    }

    setFavorites((current) => {
      if (current.some((favorite) => favorite.query === queryValue)) {
        return current;
      }

      return [{ label, query: queryValue }, ...current].slice(0, 8);
    });
  };

  const handleRemoveFavorite = (queryValue: string) => {
    setFavorites((current) =>
      current.filter((favorite) => favorite.query !== queryValue),
    );
  };

  const formatHour = (timestamp: string) =>
    new Intl.DateTimeFormat("de-DE", {
      timeZone: "Europe/Berlin",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(timestamp));

  const formatDay = (dateString: string) =>
    new Intl.DateTimeFormat("de-DE", {
      weekday: "short",
      day: "2-digit",
      month: "2-digit",
    }).format(new Date(`${dateString}T12:00:00`));

  const currentTheme = weatherData
    ? getWeatherTheme(weatherData.weather?.icon, weatherData.weather?.condition)
    : null;

  return (
    <div className="min-h-screen bg-gradient-to-b from-zinc-50 via-zinc-100 to-zinc-200 text-zinc-900 dark:from-zinc-950 dark:via-zinc-900 dark:to-zinc-950 dark:text-zinc-100 transition-colors duration-500 pb-20">
      <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-6 py-12">
        {/* Header Section */}
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 shadow-md">
              <svg className="w-6 h-6 animate-pulse-slow" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-zinc-900 via-zinc-700 to-zinc-900 bg-clip-text text-transparent dark:from-white dark:via-zinc-300 dark:to-white">
                Rumble Weather
              </h1>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Echtzeit Wetterdaten vom Deutschen Wetterdienst (DWD)
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 bg-zinc-200/50 dark:bg-zinc-800/50 p-1 rounded-full border border-zinc-200/30 dark:border-zinc-800/30 backdrop-blur-sm">
            <button
              type="button"
              onClick={() => setIsDarkMode(false)}
              className={`p-1.5 rounded-full transition ${!isDarkMode ? "bg-white text-amber-500 shadow-sm" : "text-zinc-400 hover:text-zinc-200"}`}
              aria-label="Light Mode"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m12.728 0l-.707-.707M6.343 6.343l-.707-.707M14 12a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => setIsDarkMode(true)}
              className={`p-1.5 rounded-full transition ${isDarkMode ? "bg-zinc-750 text-indigo-400 shadow-sm" : "text-zinc-500 hover:text-zinc-750"}`}
              aria-label="Dark Mode"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
              </svg>
            </button>
          </div>
        </header>

        {/* Search Panel */}
        <section className="rounded-2xl border border-zinc-200/60 bg-white/70 p-6 shadow-md dark:border-zinc-800/60 dark:bg-zinc-900/60 backdrop-blur-md">
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <input
                className="h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50/50 pl-11 pr-4 text-sm outline-none transition focus:border-zinc-400 focus:bg-white dark:border-zinc-750 dark:bg-zinc-950/50 dark:focus:border-zinc-500 dark:focus:bg-zinc-950"
                placeholder="Stadt, PLZ oder Koordinaten eingeben..."
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => event.key === "Enter" && handleSearch()}
                aria-label="Suchbegriff"
              />
              <div className="absolute left-4 top-3.5 text-zinc-400">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleSearch}
                disabled={isLoading}
                className="h-11 flex-1 sm:flex-initial rounded-xl bg-zinc-900 px-6 text-sm font-semibold text-white transition hover:bg-zinc-800 active:scale-98 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-100"
              >
                {isLoading ? (
                  <span className="flex items-center gap-2 justify-center">
                    <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Suche...
                  </span>
                ) : (
                  "Suchen"
                )}
              </button>
              <button
                type="button"
                onClick={handleAddFavorite}
                disabled={!weatherData}
                className="h-11 rounded-xl border border-zinc-200 px-4 text-sm font-semibold text-zinc-700 transition hover:border-zinc-300 hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-zinc-750 dark:text-zinc-300 dark:hover:bg-zinc-800/60"
                title="Favorit speichern"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </button>
            </div>
          </div>

          {errorMessage ? (
            <div className="mt-3 flex items-center gap-2 text-sm text-red-600 dark:text-red-400 bg-red-500/10 p-3 rounded-lg border border-red-500/20">
              <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <span>{errorMessage}</span>
            </div>
          ) : null}
        </section>

        {/* Favorites list */}
        {favorites.length ? (
          <section className="rounded-2xl border border-zinc-200/50 bg-white/40 p-4 shadow-sm dark:border-zinc-800/40 dark:bg-zinc-900/40 backdrop-blur-sm">
            <div className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
              Schnellauswahl / Favoriten
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {favorites.map((favorite) => (
                <div
                  key={favorite.query}
                  className="flex items-center gap-1 rounded-full border border-zinc-200/70 bg-white px-3 py-1 shadow-sm transition hover:border-zinc-300 dark:border-zinc-850 dark:bg-zinc-950"
                >
                  <button
                    type="button"
                    onClick={() => runSearch(favorite.query)}
                    className="text-xs font-semibold text-zinc-700 hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white"
                  >
                    {favorite.label.split(",")[0]}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemoveFavorite(favorite.query)}
                    className="p-0.5 rounded-full text-zinc-400 hover:text-red-500 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition"
                    aria-label={`Favorit ${favorite.label} entfernen`}
                  >
                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {/* Weather Results */}
        {weatherData && currentTheme ? (
          <div className="flex flex-col gap-6">
            {/* Dynamic Current Weather Hero */}
            <section className="rounded-3xl border border-zinc-250/20 bg-white/60 shadow-lg dark:bg-zinc-900/45 overflow-hidden backdrop-blur-md">
              <div className="p-6">
                <div className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider mb-4">
                  Aktuelles Wetter
                </div>
                
                <div className={`rounded-2xl border p-6 flex flex-col md:flex-row items-center justify-between gap-6 transition-all duration-500 ${currentTheme.cardBg} ${currentTheme.iconGlow}`}>
                  <div className="flex-1 text-center md:text-left">
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider ${currentTheme.badgeColor}`}>
                      <span className="w-1.5 h-1.5 rounded-full bg-current animate-ping" />
                      {currentTheme.conditionLabel}
                    </span>
                    <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
                      {weatherData.location.name}
                    </h2>
                    <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400 font-medium">
                      {weatherData.source?.station_name
                        ? `DWD Station: ${weatherData.source.station_name} (${Math.round((weatherData.source.distance ?? 0) / 100) / 10} km)`
                        : "DWD Station: Unbekannt"}
                    </p>
                    
                    <div className="mt-6 flex items-baseline justify-center md:justify-start gap-1">
                      <span className="text-6xl font-black tracking-tighter text-zinc-900 dark:text-white">
                        {weatherData.weather?.temperature !== undefined ? Math.round(weatherData.weather.temperature * 10) / 10 : "--"}
                      </span>
                      <span className="text-3xl font-light text-zinc-500 dark:text-zinc-400">°C</span>
                    </div>
                  </div>

                  <div className="flex flex-col items-center justify-center p-4 rounded-2xl bg-white/50 dark:bg-zinc-950/50 backdrop-blur-md border border-white/30 dark:border-zinc-800/40 w-32 h-32 md:w-36 md:h-36 shrink-0 shadow-inner">
                    <WeatherIcon 
                      icon={weatherData.weather?.icon} 
                      condition={weatherData.weather?.condition} 
                      className="w-20 h-20 md:w-24 md:h-24 filter drop-shadow-sm" 
                    />
                  </div>
                </div>

                {/* Info Cards Grid */}
                <div className="mt-6 grid gap-4 sm:grid-cols-2 md:grid-cols-3">
                  <div className="rounded-xl border border-zinc-200/50 bg-white/30 p-4 dark:border-zinc-800/50 dark:bg-zinc-900/20 backdrop-blur-sm flex items-center gap-4.5">
                    <div className="p-2.5 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 shrink-0">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                      </svg>
                    </div>
                    <div>
                      <div className="text-xxs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
                        Luftfeuchtigkeit
                      </div>
                      <div className="text-base font-bold text-zinc-900 dark:text-white mt-0.5">
                        {weatherData.weather?.relative_humidity ?? "--"}%
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl border border-zinc-200/50 bg-white/30 p-4 dark:border-zinc-800/50 dark:bg-zinc-900/20 backdrop-blur-sm flex items-center gap-4.5">
                    <div className="p-2.5 rounded-lg bg-teal-500/10 text-teal-600 dark:text-teal-400 shrink-0">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                      </svg>
                    </div>
                    <div>
                      <div className="text-xxs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
                        Windgeschwindigkeit
                      </div>
                      <div className="text-base font-bold text-zinc-900 dark:text-white mt-0.5">
                        {weatherData.weather?.wind_speed ?? "--"} km/h
                      </div>
                    </div>
                  </div>

                  <div className="sm:col-span-2 md:col-span-1 rounded-xl border border-zinc-200/50 bg-white/30 p-4 dark:border-zinc-800/50 dark:bg-zinc-900/20 backdrop-blur-sm flex items-center gap-4.5">
                    <div className="p-2.5 rounded-lg bg-zinc-500/10 text-zinc-500 dark:text-zinc-400 shrink-0">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <div>
                      <div className="text-xxs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
                        Aktualisierung
                      </div>
                      <div className="text-xs font-semibold text-zinc-700 dark:text-zinc-350 mt-1 truncate">
                        {weatherData.weather?.timestamp ? new Date(weatherData.weather.timestamp).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" }) + " Uhr" : "--"}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Hourly Forecast */}
            <section className="rounded-3xl border border-zinc-200/60 bg-white/70 p-6 shadow-md dark:border-zinc-800/60 dark:bg-zinc-900/60 backdrop-blur-md">
              <div className="flex items-center justify-between">
                <div className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
                  Stündliche Vorhersage (heute)
                </div>
                <span className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase bg-zinc-100 dark:bg-zinc-950 px-2 py-0.5 rounded">
                  Europe/Berlin
                </span>
              </div>
              
              {weatherData.hourly?.length ? (
                <div className="mt-4 flex gap-3 overflow-x-auto pb-3 pt-1 scrollbar-thin scrollbar-thumb-zinc-200 dark:scrollbar-thumb-zinc-800">
                  {weatherData.hourly.map((entry) => (
                    <div
                      key={entry.timestamp}
                      className="min-w-[90px] flex-shrink-0 rounded-2xl border border-zinc-150/50 bg-white p-3 text-center transition-all duration-300 hover:scale-102 hover:shadow-sm dark:border-zinc-800/70 dark:bg-zinc-950/40"
                    >
                      <div className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500">
                        {formatHour(entry.timestamp)}
                      </div>
                      <div className="my-2.5 flex justify-center">
                        <WeatherIcon 
                          icon={entry.icon} 
                          condition={entry.condition} 
                          className="w-9 h-9" 
                        />
                      </div>
                      <div className="text-sm font-bold text-zinc-900 dark:text-white">
                        {entry.temperature !== null && entry.temperature !== undefined ? `${Math.round(entry.temperature * 10) / 10}°` : "--"}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-3 text-sm text-zinc-500 dark:text-zinc-400">
                  Keine Vorhersagedaten verfügbar.
                </p>
              )}
            </section>

            {/* Mehrtages-Vorhersage */}
            <section className="rounded-3xl border border-zinc-200/60 bg-white/70 p-6 shadow-md dark:border-zinc-800/60 dark:bg-zinc-900/60 backdrop-blur-md">
              <div className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider mb-2">
                5-Tage-Vorhersage Trend
              </div>
              
              {weatherData.daily?.length ? (
                <div className="divide-y divide-zinc-200/50 dark:divide-zinc-800/50">
                  {weatherData.daily.map((entry) => {
                    const dayTheme = getWeatherTheme(entry.icon, entry.condition);
                    return (
                      <div
                        key={entry.date}
                        className="flex items-center justify-between py-4 first:pt-2 last:pb-2 gap-4"
                      >
                        {/* Date */}
                        <div className="w-24 shrink-0">
                          <div className="text-sm font-bold text-zinc-900 dark:text-white capitalize">
                            {formatDay(entry.date)}
                          </div>
                          <div className="text-[10px] font-semibold text-zinc-400 dark:text-zinc-500 mt-0.5">
                            {new Date(entry.date).toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit" })}
                          </div>
                        </div>

                        {/* Condition Icon + Label */}
                        <div className="flex items-center gap-3 flex-1 justify-start">
                          <div className="p-1 rounded-lg bg-zinc-50 dark:bg-zinc-950 shadow-inner">
                            <WeatherIcon 
                              icon={entry.icon} 
                              condition={entry.condition} 
                              className="w-7 h-7" 
                            />
                          </div>
                          <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 hidden sm:inline-block">
                            {dayTheme.conditionLabel}
                          </span>
                        </div>

                        {/* Temperature min/max range */}
                        <div className="flex items-center justify-end gap-3 text-right">
                          <span className="text-xs font-bold text-zinc-400 dark:text-zinc-500 w-10">
                            {entry.minTemp !== null && entry.minTemp !== undefined ? `${Math.round(entry.minTemp)}°` : "--"}
                          </span>
                          
                          {/* Visual range bar */}
                          <div className="w-16 h-1.5 rounded-full bg-zinc-100 dark:bg-zinc-950 overflow-hidden relative hidden xs:block shadow-inner border border-zinc-200/10">
                            <div className="absolute left-[20%] right-[15%] h-full rounded-full bg-gradient-to-r from-blue-400/80 to-amber-400/80" />
                          </div>
                          
                          <span className="text-xs font-extrabold text-zinc-900 dark:text-white w-10">
                            {entry.maxTemp !== null && entry.maxTemp !== undefined ? `${Math.round(entry.maxTemp)}°` : "--"}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="mt-3 text-sm text-zinc-500 dark:text-zinc-400">
                  Keine Mehrtagesdaten verfügbar.
                </p>
              )}
            </section>
          </div>
        ) : (
          <section className="rounded-2xl border border-zinc-200/50 bg-white/40 p-8 text-center dark:border-zinc-800/40 dark:bg-zinc-900/40 backdrop-blur-sm py-12">
            <div className="flex justify-center text-zinc-350 dark:text-zinc-650 mb-3">
              <svg className="w-12 h-12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <h3 className="text-base font-bold text-zinc-700 dark:text-zinc-300">Keine Wetterdaten geladen</h3>
            <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400 max-w-sm mx-auto">
              Gib oben den Namen einer Stadt oder eine Postleitzahl ein, um die aktuellen Messungen und Vorhersagen des DWD abzurufen.
            </p>
          </section>
        )}
      </main>
    </div>
  );
}
