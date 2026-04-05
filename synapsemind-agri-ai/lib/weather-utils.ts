// Utility function to get user location and fetch real weather data
export interface LocationData {
  latitude: number
  longitude: number
  city: string
  country: string
}

export interface WeatherInfo {
  temperature: number
  condition: string
  humidity: number
  windSpeed: number
  feelsLike: number
  uvIndex: number
  visibility: number
  pressure: number
  location: string
}

export async function getUserLocation(): Promise<LocationData> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("Geolocation not supported"))
      return
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords

        try {
          // Reverse geocoding using Open-Meteo Geocoding API
          const geoResponse = await fetch(
            `https://geocoding-api.open-meteo.com/v1/search?latitude=${latitude}&longitude=${longitude}&language=en&limit=1`
          )
          const geoData = await geoResponse.json()

          const result = geoData.results?.[0]
          resolve({
            latitude,
            longitude,
            city: result?.name || "Unknown City",
            country: result?.country || "Unknown",
          })
        } catch (error) {
          // If geocoding fails, still return coordinates
          resolve({
            latitude,
            longitude,
            city: "Current Location",
            country: "",
          })
        }
      },
      (error) => {
        reject(error)
      }
    )
  })
}

export async function fetchWeatherData(latitude: number, longitude: number, location: string): Promise<WeatherInfo> {
  try {
    const weatherResponse = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,pressure_msl&timezone=auto`
    )
    const weatherData = await weatherResponse.json()
    const current = weatherData.current

    const weatherCondition = getWeatherCondition(current.weather_code)

    return {
      temperature: Math.round(current.temperature_2m),
      condition: weatherCondition,
      humidity: current.relative_humidity_2m,
      windSpeed: Math.round(current.wind_speed_10m),
      feelsLike: Math.round(current.apparent_temperature),
      uvIndex: 5, // Open-Meteo doesn't provide UV in free tier, using default
      visibility: 10, // Default value
      pressure: Math.round(current.pressure_msl),
      location: location,
    }
  } catch (error) {
    console.error("Error fetching weather data:", error)
    throw error
  }
}

// Map WMO weather codes to conditions
function getWeatherCondition(code: number): string {
  if (code === 0 || code === 1) return "Sunny"
  if (code === 2) return "Partly Cloudy"
  if (code === 3) return "Cloudy"
  if (code === 45 || code === 48) return "Foggy"
  if (code === 51 || code === 53 || code === 55 || code === 61 || code === 63 || code === 65) return "Rainy"
  if (code === 71 || code === 73 || code === 75) return "Snowy"
  if (code === 77) return "Snow Showers"
  if (code === 80 || code === 81 || code === 82) return "Rain Showers"
  if (code === 85 || code === 86) return "Snow Showers"
  if (code === 95 || code === 96 || code === 99) return "Thunderstorm"
  return "Cloudy"
}
