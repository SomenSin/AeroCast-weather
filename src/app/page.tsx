'use client';

import { useState, useEffect, useRef } from 'react';
import { Search, MapPin, Loader2, Cloud, Droplets, Sun, Moon, Locate, Thermometer, CloudSun, CloudMoon, CloudFog, CloudDrizzle, CloudRain, CloudLightning, CloudSnow, Snowflake, Leaf, Sunrise, Sunset } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { searchLocation, getWeatherData, reverseGeocode, LocationData, WeatherData, WEATHER_CODES } from '@/lib/weather';

const DEFAULT_LOCATION: LocationData = {
  id: 1273313,
  name: 'Dehradun',
  latitude: 30.3165,
  longitude: 78.0322,
  country: 'India',
  admin1: 'Uttarakhand',
};

const WeatherIcon = ({ iconName, className, fill }: { iconName: string, className?: string, fill?: string }) => {
  switch (iconName) {
    case 'sun': return <Sun className={className} fill={fill} />;
    case 'moon': return <Moon className={className} fill={fill} />;
    case 'cloud-sun': return <CloudSun className={className} fill={fill} />;
    case 'cloud-moon': return <CloudMoon className={className} fill={fill} />;
    case 'cloud': return <Cloud className={className} fill={fill} />;
    case 'cloud-fog': return <CloudFog className={className} fill={fill} />;
    case 'cloud-drizzle': return <CloudDrizzle className={className} fill={fill} />;
    case 'cloud-rain': return <CloudRain className={className} fill={fill} />;
    case 'cloud-lightning': return <CloudLightning className={className} fill={fill} />;
    case 'cloud-snow': return <CloudSnow className={className} fill={fill} />;
    case 'snowflake': return <Snowflake className={className} fill={fill} />;
    default: return <Sun className={className} fill={fill} />;
  }
};

export default function WeatherDashboard() {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<LocationData[]>([]);
  const [showResults, setShowResults] = useState(false);
  
  const [currentLocation, setCurrentLocation] = useState<LocationData>(DEFAULT_LOCATION);
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [isLoadingWeather, setIsLoadingWeather] = useState(true);
  const [forecastTab, setForecastTab] = useState<'hourly' | 'daily'>('hourly');

  const searchRef = useRef<HTMLDivElement>(null);

  const fetchWeather = async (location: LocationData) => {
    setIsLoadingWeather(true);
    const data = await getWeatherData(location.latitude, location.longitude);
    setWeatherData(data);
    setIsLoadingWeather(false);
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchWeather(DEFAULT_LOCATION);
  }, []);

  useEffect(() => {
    if (currentLocation.latitude && currentLocation.longitude) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      fetchWeather(currentLocation);
    }
  }, [currentLocation]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowResults(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const searchTimeoutRef = useRef<NodeJS.Timeout>(null);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setSearchQuery(query);
    
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
    
    if (query.length > 2) {
      setShowResults(true);
      
      searchTimeoutRef.current = setTimeout(async () => {
        const results = await searchLocation(query);
        setSearchResults(results);
      }, 500);
    } else {
      setSearchResults([]);
      setShowResults(false);
    }
  };

  const selectLocation = (location: LocationData) => {
    setCurrentLocation(location);
    setSearchQuery('');
    setShowResults(false);
  };

  const locateMe = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          // Set a temporary name while fetching the real one
          setCurrentLocation(prev => ({
            ...prev,
            name: 'Locating...',
            latitude,
            longitude,
          }));
          
          const locationName = await reverseGeocode(latitude, longitude);
          
          setCurrentLocation({
            id: Date.now(),
            name: locationName,
            latitude,
            longitude,
            country: '',
          });
        },
        (error) => console.error(error)
      );
    }
  };

  if (isLoadingWeather || !weatherData) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#e0f4ff] text-gray-800">
        <Loader2 className="w-12 h-12 animate-spin text-blue-500" />
      </div>
    );
  }

  const currentWeather = weatherData.current;
  const todayDaily = {
    maxTemp: weatherData.daily.temperature_2m_max[0],
    minTemp: weatherData.daily.temperature_2m_min[0],
    rainChance: weatherData.daily.precipitation_probability_max?.[0] || 0,
  };

  const weatherInfo = WEATHER_CODES[currentWeather.weather_code] || WEATHER_CODES[0];
  const currentIcon = currentWeather.is_day ? weatherInfo.iconDay : weatherInfo.iconNight;
  const aqiValue = weatherData.aqi?.current.us_aqi || 52; // Default mock if not available
  
  let aqiText = "Good";
  let aqiColor = "text-green-500";
  if (aqiValue > 50) { aqiText = "Moderate"; aqiColor = "text-yellow-500"; }
  if (aqiValue > 100) { aqiText = "Unhealthy for Sensitive Groups"; aqiColor = "text-orange-500"; }
  if (aqiValue > 150) { aqiText = "Unhealthy"; aqiColor = "text-red-500"; }

  const tempCategory = currentWeather.temperature_2m < 20 ? 'Cool' : currentWeather.temperature_2m > 30 ? 'Hot' : 'Warm';

  let bgGradient = "from-[#76c2f3] via-[#a8dffd] to-[#e0f4ff]";
  let groundGradient = "from-[#89d554] to-[#a3e56c]";
  if (currentWeather.temperature_2m > 30) {
    bgGradient = "from-[#fcd34d] via-[#fbbf24] to-[#fef3c7]";
    groundGradient = "from-[#d97706] to-[#f59e0b]";
  } else if (currentWeather.temperature_2m > 20) {
    bgGradient = "from-[#93c5fd] via-[#bfdbfe] to-[#eff6ff]";
    groundGradient = "from-[#65a30d] to-[#84cc16]";
  } else if (currentWeather.temperature_2m < 10) {
    bgGradient = "from-[#cbd5e1] via-[#e2e8f0] to-[#f8fafc]";
    groundGradient = "from-[#94a3b8] to-[#cbd5e1]";
  }

  return (
    <div className="min-h-screen font-sans flex flex-col items-center p-4 sm:p-8 relative overflow-x-hidden">
      {/* Background with CSS landscape simulation */}
      <div className="fixed inset-0 z-[-1] overflow-hidden pointer-events-none">
        {/* Sky */}
        <div className={`absolute inset-0 bg-gradient-to-br ${bgGradient} animate-gradient transition-colors duration-1000`}></div>
        {/* Clouds */}
        <div className="absolute top-[10%] left-[10%] opacity-80"><Cloud className="w-32 h-32 text-white" fill="white" /></div>
        <div className="absolute top-[5%] right-[20%] opacity-60"><Cloud className="w-48 h-48 text-white" fill="white" /></div>
        <div className="absolute top-[20%] right-[5%] opacity-90"><Cloud className="w-24 h-24 text-white" fill="white" /></div>
        {/* Sun */}
        <div className="absolute top-[15%] right-[30%] w-64 h-64 rounded-full bg-white opacity-20 blur-3xl"></div>
        <div className="absolute top-[20%] right-[35%] w-32 h-32 rounded-full bg-white opacity-80 shadow-[0_0_50px_rgba(255,255,255,1)]"></div>
        {/* Ground */}
        <div className={`absolute bottom-0 left-0 right-0 h-[30vh] bg-gradient-to-br ${groundGradient} rounded-t-[100%_40px] animate-gradient transition-colors duration-1000`}></div>
      </div>

      <div className="w-full max-w-[1600px] relative z-10">
        {/* Search Bar */}
        <div className="relative w-full max-w-xl mx-auto mb-8" ref={searchRef}>
          <div className="relative group shadow-lg rounded-full">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              className="block w-full pl-12 pr-12 py-3 sm:py-4 bg-white/95 backdrop-blur-md border-none rounded-full text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm transition-shadow hover:shadow-md text-base sm:text-lg"
              placeholder="Search any Location, City, State or Country"
              value={searchQuery}
              onChange={handleSearch}
              onFocus={() => searchQuery.length > 2 && setShowResults(true)}
              onBlur={() => setShowResults(false)}
            />
            <button 
              onClick={locateMe}
              className="absolute inset-y-0 right-0 pr-4 flex items-center hover:scale-110 transition-transform active:scale-95"
              title="Use Current Location"
            >
              <Locate className="h-6 w-6 text-blue-500" />
            </button>
          </div>

          {/* Search Results */}
          {showResults && searchResults.length > 0 && (
            <div className="absolute z-50 mt-2 w-full bg-white rounded-2xl shadow-2xl overflow-hidden border border-gray-100">
              <ul className="max-h-[300px] overflow-y-auto">
                {searchResults.map((loc) => (
                  <li
                    key={loc.id}
                    className="px-6 py-4 hover:bg-blue-50 cursor-pointer flex items-center gap-4 border-b border-gray-50 last:border-0 transition-colors"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      selectLocation(loc);
                    }}
                  >
                    <MapPin className="w-5 h-5 text-blue-400 flex-shrink-0" />
                    <div>
                      <p className="text-base font-semibold text-gray-800">{loc.name}</p>
                      <p className="text-sm text-gray-500">
                        {loc.admin1 ? `${loc.admin1}, ` : ''}{loc.country}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Data Container */}
        <div className="bg-white/60 backdrop-blur-2xl rounded-[2.5rem] p-4 sm:p-10 lg:p-12 shadow-[0_20px_50px_rgba(0,0,0,0.1)] border border-white/50 w-full max-w-full overflow-hidden">
          <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 w-full min-w-0">
            
            {/* Left Column: Current Details */}
            <div className="text-[#1f2937] flex-1 flex flex-col justify-center min-w-0">
              
              <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-8 mb-10">
                <div className="flex flex-col">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="bg-blue-100 p-2 rounded-full">
                      <MapPin className="w-6 h-6 text-blue-600" />
                    </div>
                    <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-gray-900">{currentLocation.name}</h1>
                  </div>
                  <p className="text-xl text-[#4b5563] ml-12 mb-6 font-medium">Weather Conditions</p>

                  <div className="flex items-center gap-4 ml-4">
                    <WeatherIcon 
                      iconName={currentIcon} 
                      className="w-24 h-24 text-gray-800 drop-shadow-lg" 
                      fill="currentColor" 
                    />
                    <div className="flex items-start">
                      <span className="text-[5rem] sm:text-[8rem] leading-none font-bold tracking-tighter text-gray-900 drop-shadow-sm">
                        {Math.round(currentWeather.temperature_2m)}°
                      </span>
                      <span className="text-3xl sm:text-6xl mt-4 font-semibold text-gray-600">c</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex flex-col gap-4 bg-white/40 p-6 sm:p-8 rounded-[2rem] shadow-sm border border-white/60">
                   <div className="text-3xl font-bold text-gray-800 mb-2">{weatherInfo.description}</div>
                   <div className="flex items-center gap-3 text-lg text-[#4b5563] bg-white/70 px-4 py-2.5 rounded-xl w-max shadow-sm">
                     <Thermometer className="w-6 h-6 text-gray-600"/> 
                     <span>Feels Like <strong className="text-gray-900">{Math.round(currentWeather.apparent_temperature)}°c</strong></span>
                   </div>
                   <div className="flex items-center gap-3 text-lg text-[#4b5563] bg-white/70 px-4 py-2.5 rounded-xl w-max shadow-sm">
                     <Droplets className="w-6 h-6 text-blue-500"/> 
                     <span>Rain Chance <strong className="text-gray-900">{todayDaily.rainChance}%</strong></span>
                   </div>
                </div>
              </div>

              <div className="flex items-center gap-6 mb-10 ml-6">
                 <div className="flex gap-4 text-xl font-bold text-gray-700 bg-white/60 px-5 py-2.5 rounded-2xl shadow-sm border border-white/50">
                    <span className="flex items-center gap-1 text-red-500">↑ {Math.round(todayDaily.maxTemp)}°c</span>
                    <span className="flex items-center gap-1 text-blue-500">↓ {Math.round(todayDaily.minTemp)}°c</span>
                 </div>
                 <span className="bg-[#818cf8] text-white px-8 py-3 rounded-2xl text-sm font-bold shadow-md tracking-wider uppercase">
                   {tempCategory}
                 </span>
              </div>

              {/* Bottom Cards */}
              <div className="flex flex-wrap xl:justify-start gap-6 mt-4 w-full">
                 {/* AQI Card */}
                 <div className="bg-white text-gray-800 rounded-3xl p-6 flex-1 min-w-[280px] max-w-sm relative overflow-hidden flex flex-col justify-between shadow-[0_10px_30px_rgba(0,0,0,0.05)] border border-gray-100 transition-transform hover:-translate-y-1">
                    <div className="flex justify-between items-start mb-4">
                       <div className={`w-14 h-14 rounded-2xl flex items-center justify-center border bg-gray-50 border-gray-100`}>
                          <Leaf className={`w-8 h-8 ${aqiColor}`} />
                       </div>
                       <div className="text-right">
                         <div className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-1">Air Quality</div>
                         <div className="text-5xl font-black text-gray-900 tracking-tighter">{aqiValue}</div>
                       </div>
                    </div>
                    <div className="mt-auto">
                       <div className="text-base font-medium text-gray-600 leading-snug bg-gray-50 p-4 rounded-xl flex flex-col gap-1">
                         <span className="text-xs text-gray-400 uppercase font-bold tracking-wider">Health Status</span>
                         <span className={`text-xl font-bold ${aqiColor}`}>{aqiText}</span>
                       </div>
                    </div>
                 </div>

                 {/* Humidity Card */}
                 <div className="bg-white text-gray-800 rounded-3xl p-6 flex-1 min-w-[280px] max-w-sm shadow-[0_10px_30px_rgba(0,0,0,0.05)] border border-gray-100 flex flex-col justify-between transition-transform hover:-translate-y-1">
                    <div className="flex justify-between items-start">
                       <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center border border-blue-100">
                          <Droplets className="w-8 h-8 text-blue-500" fill="currentColor" />
                       </div>
                       <div className="text-right">
                         <div className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-1">Humidity</div>
                         <div className="text-5xl font-black text-gray-900 tracking-tighter">{currentWeather.relative_humidity_2m}<span className="text-2xl text-gray-400 font-bold">%</span></div>
                       </div>
                    </div>
                    <div className="text-base font-medium text-gray-600 mt-6 leading-snug bg-gray-50 p-3 rounded-xl">
                       Current relative humidity level.
                    </div>
                 </div>

                 {/* Sunrise & Sunset Card */}
                 <div className="bg-white text-gray-800 rounded-3xl p-6 flex-1 min-w-[280px] max-w-sm shadow-[0_10px_30px_rgba(0,0,0,0.05)] border border-gray-100 flex flex-col justify-center transition-transform hover:-translate-y-1">
                    <div className="flex flex-col gap-5">
                       <div className="flex items-center gap-4 border-b border-gray-100 pb-4">
                          <div className="w-12 h-12 bg-orange-50 rounded-xl flex items-center justify-center border border-orange-100 shadow-sm">
                             <Sunrise className="w-6 h-6 text-orange-500" />
                          </div>
                          <div>
                            <div className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-0.5">Sunrise</div>
                            <div className="text-xl font-black text-gray-900">{format(parseISO(weatherData.daily.sunrise[0]), 'h:mm a')}</div>
                          </div>
                       </div>
                       <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center border border-indigo-100 shadow-sm">
                             <Sunset className="w-6 h-6 text-indigo-500" />
                          </div>
                          <div>
                            <div className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-0.5">Sunset</div>
                            <div className="text-xl font-black text-gray-900">{format(parseISO(weatherData.daily.sunset[0]), 'h:mm a')}</div>
                          </div>
                       </div>
                    </div>
                 </div>
              </div>

            </div>

            {/* Right Column: Forecast */}
            <div className="flex flex-col relative h-full w-full lg:w-[420px] xl:w-[480px] 2xl:w-[550px] flex-shrink-0">
               
               {/* Forecast Box */}
               <div className="bg-[#1f2937] backdrop-blur-xl rounded-[2rem] p-4 sm:p-8 text-white shadow-2xl h-full flex flex-col min-h-[520px] overflow-hidden">
                  <div className="flex bg-[#374151] rounded-xl w-full sm:w-max mb-8 p-1 shadow-inner">
                     <button 
                       className={`px-4 sm:px-8 py-2.5 rounded-lg text-xs sm:text-sm font-bold flex-1 sm:flex-none transition-all duration-200 ${forecastTab === 'hourly' ? 'bg-[#60a5fa] text-white shadow-md' : 'text-gray-400 hover:text-white hover:bg-gray-700/50'}`}
                       onClick={() => setForecastTab('hourly')}
                     >
                       Hourly Forecast
                     </button>
                     <button 
                       className={`px-4 sm:px-8 py-2.5 rounded-lg text-xs sm:text-sm font-bold flex-1 sm:flex-none transition-all duration-200 ${forecastTab === 'daily' ? 'bg-[#60a5fa] text-white shadow-md' : 'text-gray-400 hover:text-white hover:bg-gray-700/50'}`}
                       onClick={() => setForecastTab('daily')}
                     >
                       7-Day Forecast
                     </button>
                  </div>

                  <div className="flex-1 flex flex-col">
                    {forecastTab === 'hourly' && (
                      <div className="relative h-full flex flex-col justify-between pt-4 overflow-x-auto no-scrollbar">
                        <div className="grid grid-cols-6 gap-1 items-end pb-12 relative px-1 min-w-[310px] sm:min-w-[350px]">
                           {/* Connecting Line for the dots */}
                           <div className="absolute top-[55px] left-[8.33%] right-[8.33%] h-1 bg-gray-600 rounded-full opacity-50"></div>
                           
                           {weatherData.hourly.time.slice(0, 6).map((timeStr, index) => {
                             const date = parseISO(timeStr);
                             const isNow = index === 0;
                             const temp = Math.round(weatherData.hourly.temperature_2m[index]);
                             const rain = weatherData.hourly.precipitation_probability[index];
                             const code = weatherData.hourly.weather_code[index];
                             const isDay = weatherData.hourly.is_day[index];
                             const hourlyInfo = WEATHER_CODES[code] || WEATHER_CODES[0];
                             const hourlyIcon = isDay ? hourlyInfo.iconDay : hourlyInfo.iconNight;

                              return (
                                <div key={timeStr} className="flex flex-col items-center gap-5 relative z-10 w-full">
                                   <span className={`text-sm sm:text-base font-bold ${isNow ? 'text-blue-400' : 'text-gray-300'}`}>{isNow ? 'Now' : format(date, 'h a')}</span>
                                  
                                  <div className="flex flex-col items-center gap-2">
                                    <WeatherIcon iconName={hourlyIcon} className="w-8 h-8 text-white drop-shadow-md" />
                                    <span className="font-black text-xl">{temp}°</span>
                                  </div>
                                  
                                  {/* Dot on the line */}
                                  <div className={`w-4 h-4 rounded-full mt-2 border-4 ${isNow ? 'bg-blue-400 border-white shadow-[0_0_15px_rgba(96,165,250,0.8)]' : 'bg-gray-300 border-gray-700'}`}></div>
                                  
                                  <div className="flex items-center justify-center gap-1 sm:gap-1.5 text-[10px] sm:text-xs font-bold text-gray-400 mt-3 bg-gray-800/50 px-1.5 py-1 rounded-md w-full whitespace-nowrap">
                                    <Droplets className="w-3 h-3 text-blue-400 shrink-0" /> {rain}%
                                  </div>
                               </div>
                             );
                           })}
                        </div>
                        <div className="mt-auto bg-gray-800/50 rounded-2xl p-5 text-base font-medium text-gray-300 border border-gray-700">
                           It is likely to be {weatherInfo.description.toLowerCase()}; {currentWeather.weather_code < 3 ? "sun protection may help." : "an umbrella might not be needed."}
                        </div>
                      </div>
                    )}

                    {forecastTab === 'daily' && (
                      <div className="space-y-1 flex-1 flex flex-col justify-between">
                        {weatherData.daily.time.slice(0, 7).map((timeStr, index) => {
                          const date = parseISO(timeStr);
                          const isToday = index === 0;
                          const maxTemp = Math.round(weatherData.daily.temperature_2m_max[index]);
                          const minTemp = Math.round(weatherData.daily.temperature_2m_min[index]);
                          const code = weatherData.daily.weather_code[index];
                          const info = WEATHER_CODES[code] || WEATHER_CODES[0];

                          return (
                            <div key={timeStr} className={`flex items-center justify-between p-3 rounded-xl transition-colors gap-2 ${isToday ? 'bg-blue-500/20 border border-blue-500/30' : 'hover:bg-gray-800/50'}`}>
                              <span className={`w-20 sm:w-24 text-sm sm:text-base font-bold shrink-0 ${isToday ? 'text-blue-400' : 'text-gray-200'}`}>{isToday ? 'Today' : format(date, 'EEE')}</span>
                              <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
                                 <WeatherIcon iconName={info.iconDay} className="w-5 h-5 sm:w-6 sm:h-6 text-white shrink-0" />
                                 <span className="text-xs sm:text-sm font-medium text-gray-300 truncate">{info.description}</span>
                              </div>
                              <div className="flex justify-end gap-2 sm:gap-4 w-20 sm:w-24 text-sm sm:text-base font-black shrink-0">
                                <span className="text-white">{maxTemp}°</span>
                                <span className="text-gray-500">{minTemp}°</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
               </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
