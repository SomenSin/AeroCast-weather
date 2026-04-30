import axios from 'axios';

// Open-Meteo WMO Weather interpretation codes
export const WEATHER_CODES: Record<number, { description: string; iconDay: string; iconNight: string; bgClass: string }> = {
  0: { description: 'Sunny / Clear', iconDay: 'sun', iconNight: 'moon', bgClass: 'from-blue-400 to-blue-300' },
  1: { description: 'Mainly clear', iconDay: 'cloud-sun', iconNight: 'cloud-moon', bgClass: 'from-blue-400 to-blue-300' },
  2: { description: 'Partly cloudy', iconDay: 'cloud-sun', iconNight: 'cloud-moon', bgClass: 'from-blue-300 to-gray-300' },
  3: { description: 'Overcast', iconDay: 'cloud', iconNight: 'cloud', bgClass: 'from-gray-400 to-gray-300' },
  45: { description: 'Fog', iconDay: 'cloud-fog', iconNight: 'cloud-fog', bgClass: 'from-gray-400 to-gray-300' },
  48: { description: 'Depositing rime fog', iconDay: 'cloud-fog', iconNight: 'cloud-fog', bgClass: 'from-gray-400 to-gray-300' },
  51: { description: 'Light drizzle', iconDay: 'cloud-drizzle', iconNight: 'cloud-drizzle', bgClass: 'from-gray-500 to-gray-400' },
  53: { description: 'Moderate drizzle', iconDay: 'cloud-drizzle', iconNight: 'cloud-drizzle', bgClass: 'from-gray-500 to-gray-400' },
  55: { description: 'Dense drizzle', iconDay: 'cloud-drizzle', iconNight: 'cloud-drizzle', bgClass: 'from-gray-500 to-gray-400' },
  56: { description: 'Light freezing drizzle', iconDay: 'cloud-snow', iconNight: 'cloud-snow', bgClass: 'from-gray-400 to-blue-200' },
  57: { description: 'Dense freezing drizzle', iconDay: 'cloud-snow', iconNight: 'cloud-snow', bgClass: 'from-gray-400 to-blue-200' },
  61: { description: 'Slight rain', iconDay: 'cloud-rain', iconNight: 'cloud-rain', bgClass: 'from-gray-600 to-gray-500' },
  63: { description: 'Moderate rain', iconDay: 'cloud-rain', iconNight: 'cloud-rain', bgClass: 'from-gray-600 to-gray-500' },
  65: { description: 'Heavy rain', iconDay: 'cloud-rain', iconNight: 'cloud-rain', bgClass: 'from-gray-700 to-gray-600' },
  66: { description: 'Light freezing rain', iconDay: 'cloud-snow', iconNight: 'cloud-snow', bgClass: 'from-gray-500 to-blue-200' },
  67: { description: 'Heavy freezing rain', iconDay: 'cloud-snow', iconNight: 'cloud-snow', bgClass: 'from-gray-500 to-blue-200' },
  71: { description: 'Slight snow fall', iconDay: 'cloud-snow', iconNight: 'cloud-snow', bgClass: 'from-blue-200 to-white' },
  73: { description: 'Moderate snow fall', iconDay: 'cloud-snow', iconNight: 'cloud-snow', bgClass: 'from-blue-200 to-white' },
  75: { description: 'Heavy snow fall', iconDay: 'cloud-snow', iconNight: 'cloud-snow', bgClass: 'from-blue-200 to-white' },
  77: { description: 'Snow grains', iconDay: 'snowflake', iconNight: 'snowflake', bgClass: 'from-blue-200 to-white' },
  80: { description: 'Slight rain showers', iconDay: 'cloud-rain', iconNight: 'cloud-rain', bgClass: 'from-gray-500 to-gray-400' },
  81: { description: 'Moderate rain showers', iconDay: 'cloud-rain', iconNight: 'cloud-rain', bgClass: 'from-gray-600 to-gray-500' },
  82: { description: 'Violent rain showers', iconDay: 'cloud-lightning', iconNight: 'cloud-lightning', bgClass: 'from-gray-800 to-gray-600' },
  85: { description: 'Slight snow showers', iconDay: 'cloud-snow', iconNight: 'cloud-snow', bgClass: 'from-blue-300 to-blue-100' },
  86: { description: 'Heavy snow showers', iconDay: 'snowflake', iconNight: 'snowflake', bgClass: 'from-blue-400 to-blue-200' },
  95: { description: 'Thunderstorm', iconDay: 'cloud-lightning', iconNight: 'cloud-lightning', bgClass: 'from-gray-800 to-gray-700' },
  96: { description: 'Thunderstorm with slight hail', iconDay: 'cloud-lightning', iconNight: 'cloud-lightning', bgClass: 'from-gray-800 to-gray-700' },
  99: { description: 'Thunderstorm with heavy hail', iconDay: 'cloud-lightning', iconNight: 'cloud-lightning', bgClass: 'from-gray-900 to-gray-800' },
};

export interface LocationData {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country: string;
  admin1?: string; // State/Province
}

export interface WeatherData {
  current: {
    temperature_2m: number;
    relative_humidity_2m: number;
    apparent_temperature: number;
    is_day: number;
    precipitation: number;
    weather_code: number;
    wind_speed_10m: number;
    wind_direction_10m: number;
  };
  hourly: {
    time: string[];
    temperature_2m: number[];
    weather_code: number[];
    precipitation_probability: number[];
    is_day: number[];
  };
  daily: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    sunrise: string[];
    sunset: string[];
    uv_index_max: number[];
    precipitation_probability_max: number[];
  };
  aqi?: {
    current: {
      us_aqi: number;
    };
  };
}

export async function searchLocation(query: string): Promise<LocationData[]> {
  if (!query) return [];
  try {
    const res = await axios.get(`https://geocoding-api.open-meteo.com/v1/search`, {
      params: {
        name: query,
        count: 5,
        language: 'en',
        format: 'json',
      },
    });
    return res.data.results || [];
  } catch (error) {
    console.error('Error fetching location:', error);
    return [];
  }
}

export async function getWeatherData(lat: number, lon: number): Promise<WeatherData | null> {
  try {
    const [weatherRes, aqiRes] = await Promise.all([
      axios.get(`https://api.open-meteo.com/v1/forecast`, {
        params: {
          latitude: lat,
          longitude: lon,
          current: 'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m,wind_direction_10m',
          hourly: 'temperature_2m,weather_code,precipitation_probability,is_day',
          daily: 'weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_probability_max',
          timezone: 'auto',
          forecast_hours: 24,
        },
      }),
      axios.get(`https://air-quality-api.open-meteo.com/v1/air-quality`, {
        params: {
          latitude: lat,
          longitude: lon,
          current: 'us_aqi',
          timezone: 'auto',
        },
      }).catch(() => null) // Ignore errors if AQI is not available
    ]);

    const data = weatherRes.data;
    if (aqiRes && aqiRes.data) {
      data.aqi = aqiRes.data;
    }
    
    return data;
  } catch (error) {
    console.error('Error fetching weather:', error);
    return null;
  }
}

export async function reverseGeocode(lat: number, lon: number): Promise<string> {
  try {
    const res = await axios.get(`https://nominatim.openstreetmap.org/reverse`, {
      params: {
        format: 'jsonv2',
        lat,
        lon,
      },
      headers: {
        'User-Agent': 'WeatherApp-NextJS-SomenSin'
      }
    });
    
    if (res.data) {
      const { address } = res.data;
      return address.city || address.town || address.village || address.suburb || address.state || 'Current Location';
    }
    return 'Current Location';
  } catch (error) {
    console.error('Reverse geocoding error:', error);
    return 'Current Location';
  }
}
