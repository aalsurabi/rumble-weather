'use server';

const BRIGHT_SKY_BASE_URL = 'https://api.brightsky.dev';
const NOMINATIM_BASE_URL = 'https://nominatim.openstreetmap.org/search';
const DEFAULT_TIME_ZONE = 'Europe/Berlin';

type GeocodeResult = {
  lat: string;
  lon: string;
  display_name: string;
};

type ResolvedLocation = {
  name: string;
  lat: number;
  lon: number;
};

type Source = {
  id: number;
  dwd_station_id: string | null;
  wmo_station_id: string | null;
  station_name: string | null;
  observation_type: 'historical' | 'current' | 'synop' | 'forecast';
  first_record: string;
  last_record: string;
  lat: number;
  lon: number;
  height: number;
  distance?: number;
};

type SourcesResponse = {
  sources: Source[];
};

type CurrentWeather = {
  temperature?: number;
  wind_speed?: number;
  relative_humidity?: number;
  pressure_msl?: number;
  condition?: string;
  icon?: string;
  timestamp?: string;
};

type CurrentWeatherResponse = {
  weather: CurrentWeather | null;
};

type WeatherRecord = {
  timestamp: string;
  temperature?: number | null;
  relative_humidity?: number | null;
  wind_speed?: number | null;
  condition?: string | null;
  icon?: string | null;
};

type WeatherResponse = {
  weather: WeatherRecord[];
};

type HourlyForecastEntry = {
  timestamp: string;
  temperature?: number | null;
  condition?: string | null;
  icon?: string | null;
};

type DailyForecastEntry = {
  date: string;
  minTemp?: number | null;
  maxTemp?: number | null;
  condition?: string | null;
  icon?: string | null;
};

type WeatherLookupResult = {
  location: ResolvedLocation;
  source: Source | null;
  weather: CurrentWeather | null;
  hourly: HourlyForecastEntry[];
  daily: DailyForecastEntry[];
};

async function fetchJson<T>(url: string, headers?: Record<string, string>): Promise<T> {
  const response = await fetch(url, {
    cache: 'no-store',
    headers,
  });
  if (!response.ok) {
    throw new Error(`Bright Sky request failed: ${response.status}`);
  }
  return (await response.json()) as T;
}

function parseLatLon(input: string): ResolvedLocation | null {
  const parts = input.split(/[\s,]+/).filter(Boolean);
  if (parts.length !== 2) {
    return null;
  }

  const lat = Number(parts[0]);
  const lon = Number(parts[1]);
  if (Number.isNaN(lat) || Number.isNaN(lon)) {
    return null;
  }

  if (lat < -90 || lat > 90 || lon < -180 || lon > 180) {
    return null;
  }

  return {
    name: `${lat}, ${lon}`,
    lat,
    lon,
  };
}

function formatDateInTimeZone(date: Date, timeZone: string): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const year = parts.find((part) => part.type === 'year')?.value ?? '1970';
  const month = parts.find((part) => part.type === 'month')?.value ?? '01';
  const day = parts.find((part) => part.type === 'day')?.value ?? '01';
  return `${year}-${month}-${day}`;
}

function formatHourInTimeZone(date: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    hour: '2-digit',
    hour12: false,
  }).formatToParts(date);
  const hour = parts.find((part) => part.type === 'hour')?.value ?? '0';
  return Number(hour);
}

function toDailySummary(records: WeatherRecord[], timeZone: string): DailyForecastEntry[] {
  const grouped = new Map<string, WeatherRecord[]>();

  records.forEach((record) => {
    const dateKey = formatDateInTimeZone(new Date(record.timestamp), timeZone);
    const group = grouped.get(dateKey);
    if (group) {
      group.push(record);
    } else {
      grouped.set(dateKey, [record]);
    }
  });

  return Array.from(grouped.entries()).map(([date, dayRecords]) => {
    let minTemp: number | null = null;
    let maxTemp: number | null = null;
    let fallbackRecord: WeatherRecord | null = null;
    let noonRecord: WeatherRecord | null = null;

    dayRecords.forEach((record) => {
      const temp = record.temperature ?? null;
      if (temp !== null) {
        minTemp = minTemp === null ? temp : Math.min(minTemp, temp);
        maxTemp = maxTemp === null ? temp : Math.max(maxTemp, temp);
      }

      if (!fallbackRecord && (record.icon || record.condition)) {
        fallbackRecord = record;
      }

      if (!noonRecord && formatHourInTimeZone(new Date(record.timestamp), timeZone) === 12) {
        noonRecord = record;
      }
    });

    const displayRecord = noonRecord ?? fallbackRecord;

    return {
      date,
      minTemp,
      maxTemp,
      condition: displayRecord?.condition ?? null,
      icon: displayRecord?.icon ?? null,
    };
  });
}

async function resolveLocation(query: string): Promise<ResolvedLocation> {
  const directCoords = parseLatLon(query);
  if (directCoords) {
    return directCoords;
  }

  const geocodeUrl = `${NOMINATIM_BASE_URL}?q=${encodeURIComponent(
    query,
  )}&format=json&limit=1&addressdetails=1`;
  const geocodeResults = await fetchJson<GeocodeResult[]>(geocodeUrl, {
    'User-Agent': 'rumble-weather/1.0 (local dev)',
  });
  const firstResult = geocodeResults[0];

  if (!firstResult) {
    throw new Error('No location found for the provided query.');
  }

  return {
    name: firstResult.display_name,
    lat: Number(firstResult.lat),
    lon: Number(firstResult.lon),
  };
}

export async function fetchWeatherForLocation(
  query: string,
): Promise<WeatherLookupResult> {
  const sanitizedQuery = query.trim();
  if (!sanitizedQuery) {
    throw new Error('Query must not be empty.');
  }

  const location = await resolveLocation(sanitizedQuery);
  const sourcesUrl = `${BRIGHT_SKY_BASE_URL}/sources?lat=${location.lat}&lon=${location.lon}`;
  const sourceData = await fetchJson<SourcesResponse>(sourcesUrl);
  const source = sourceData.sources[0] ?? null;

  const weatherUrl = `${BRIGHT_SKY_BASE_URL}/current_weather?lat=${location.lat}&lon=${location.lon}`;
  const weatherData = await fetchJson<CurrentWeatherResponse>(weatherUrl);

  const today = new Date();
  const startDate = formatDateInTimeZone(today, DEFAULT_TIME_ZONE);
  const endDate = formatDateInTimeZone(
    new Date(today.getTime() + 4 * 24 * 60 * 60 * 1000),
    DEFAULT_TIME_ZONE,
  );
  const hourlyUrl = `${BRIGHT_SKY_BASE_URL}/weather?lat=${location.lat}&lon=${location.lon}&date=${startDate}&last_date=${endDate}&tz=${DEFAULT_TIME_ZONE}`;
  const hourlyData = await fetchJson<WeatherResponse>(hourlyUrl);
  const hourly = hourlyData.weather
    .filter(
      (record) =>
        formatDateInTimeZone(new Date(record.timestamp), DEFAULT_TIME_ZONE) === startDate,
    )
    .map((record) => ({
      timestamp: record.timestamp,
      temperature: record.temperature ?? null,
      condition: record.condition ?? null,
      icon: record.icon ?? null,
    }));
  const daily = toDailySummary(hourlyData.weather, DEFAULT_TIME_ZONE);

  return {
    location,
    source,
    weather: weatherData.weather ?? null,
    hourly,
    daily,
  };
}
