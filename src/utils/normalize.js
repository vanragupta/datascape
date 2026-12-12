
export function normalize(value, min, max) {
  if (max === min) return 0;

  return Math.max(0, Math.min(1, (value - min) / (max - min)));
}

export function normalizeWeather(weather) {
  return {
    temperature: normalize(weather.temperature, -10, 50),
    humidity: normalize(weather.humidity, 0, 100),
    precipitation: normalize(weather.precipitation, 0, 10),
    windSpeed: normalize(weather.windSpeed, 0, 100),
    cloudCover: normalize(weather.cloudCover, 0, 100)
  };
}
