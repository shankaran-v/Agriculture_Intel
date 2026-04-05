"use client"

import { useState, useEffect } from "react"
import { Cloud, CloudRain, Sun, Wind, Droplets, Eye, Gauge } from "lucide-react"
import { getUserLocation, fetchWeatherData, type WeatherInfo } from "@/lib/weather-utils"

export function WeatherBar() {
  const [weatherData, setWeatherData] = useState<WeatherInfo | null>(null)
  const [isUpdating, setIsUpdating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const loadWeather = async () => {
      try {
        setIsUpdating(true)
        const location = await getUserLocation()
        const weather = await fetchWeatherData(location.latitude, location.longitude, `${location.city}, ${location.country}`)
        setWeatherData(weather)
        setError(null)
      } catch (err) {
        console.error("Failed to load weather:", err)
        setError("Location access denied")
        // Fallback to default location
        try {
          const weather = await fetchWeatherData(28.6139, 77.209, "Delhi, India")
          setWeatherData(weather)
        } catch {
          setError("Weather unavailable")
        }
      } finally {
        setIsUpdating(false)
      }
    }

    loadWeather()
    // Update weather every 5 minutes
    const interval = setInterval(loadWeather, 5 * 60 * 1000)
    return () => clearInterval(interval)
  }, [])

  const getWeatherIcon = (condition: string) => {
    switch (condition.toLowerCase()) {
      case "sunny":
        return <Sun className="h-4 w-4 text-yellow-400" />
      case "cloudy":
        return <Cloud className="h-4 w-4 text-gray-400" />
      case "partly cloudy":
        return <Cloud className="h-4 w-4 text-gray-300" />
      case "rainy":
        return <CloudRain className="h-4 w-4 text-blue-400" />
      case "thunderstorm":
        return <CloudRain className="h-4 w-4 text-purple-400" />
      default:
        return <Sun className="h-4 w-4 text-yellow-400" />
    }
  }

  const getUVColor = (uv: number) => {
    if (uv <= 2) return "text-green-400"
    if (uv <= 5) return "text-yellow-400"
    if (uv <= 7) return "text-orange-400"
    if (uv <= 10) return "text-red-400"
    return "text-red-600"
  }

  if (error || !weatherData) {
    return (
      <div className="w-full bg-gradient-to-r from-blue-900/40 via-blue-800/40 to-blue-900/40 backdrop-blur-sm border-y border-white/20 shadow-lg">
        <div className="container px-4 py-3">
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <Cloud className="h-4 w-4" />
            <span>{error || "Loading weather..."}</span>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full bg-gradient-to-r from-blue-900/40 via-blue-800/40 to-blue-900/40 backdrop-blur-sm border-y border-white/20 shadow-lg">
      <div className="container px-4 py-3">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4 items-center text-sm">
          {/* Location & Main Condition */}
          <div className="col-span-2 md:col-span-2 flex items-center gap-3 border-r border-white/20 pr-4">
            <div className="flex items-center gap-2">
              {getWeatherIcon(weatherData.condition)}
              <div>
                <div className="font-semibold text-foreground">{weatherData.location}</div>
                <div className="text-xs text-muted-foreground">{weatherData.condition}</div>
              </div>
            </div>
          </div>

          {/* Temperature */}
          <div className="flex items-center gap-2 border-r border-white/20 pr-4">
            <Sun className="h-4 w-4 text-yellow-400" />
            <div>
              <div className="text-xs text-muted-foreground">Temp</div>
              <div className="font-semibold">{weatherData.temperature}°C</div>
            </div>
          </div>

          {/* Feels Like */}
          <div className="hidden md:flex items-center gap-2 border-r border-white/20 pr-4">
            <Cloud className="h-4 w-4 text-gray-400" />
            <div>
              <div className="text-xs text-muted-foreground">Feels Like</div>
              <div className="font-semibold">{weatherData.feelsLike}°C</div>
            </div>
          </div>

          {/* Humidity */}
          <div className="hidden lg:flex items-center gap-2 border-r border-white/20 pr-4">
            <Droplets className="h-4 w-4 text-blue-400" />
            <div>
              <div className="text-xs text-muted-foreground">Humidity</div>
              <div className="font-semibold">{weatherData.humidity}%</div>
            </div>
          </div>

          {/* Wind Speed */}
          <div className="hidden lg:flex items-center gap-2 border-r border-white/20 pr-4">
            <Wind className="h-4 w-4 text-cyan-400" />
            <div>
              <div className="text-xs text-muted-foreground">Wind</div>
              <div className="font-semibold">{weatherData.windSpeed} km/h</div>
            </div>
          </div>

          {/* UV Index */}
          <div className="hidden lg:flex items-center gap-2 border-r border-white/20 pr-4">
            <Sun className="h-4 w-4" />
            <div>
              <div className="text-xs text-muted-foreground">UV Index</div>
              <div className={`font-semibold ${getUVColor(weatherData.uvIndex)}`}>
                {weatherData.uvIndex}
              </div>
            </div>
          </div>

          {/* Visibility */}
          <div className="hidden xl:flex items-center gap-2 border-r border-white/20 pr-4">
            <Eye className="h-4 w-4 text-purple-400" />
            <div>
              <div className="text-xs text-muted-foreground">Visibility</div>
              <div className="font-semibold">{weatherData.visibility} km</div>
            </div>
          </div>

          {/* Pressure */}
          <div className="hidden xl:flex items-center gap-2">
            <Gauge className="h-4 w-4 text-pink-400" />
            <div>
              <div className="text-xs text-muted-foreground">Pressure</div>
              <div className="font-semibold">{weatherData.pressure} mb</div>
            </div>
          </div>

          {/* Live Indicator */}
          <div className="col-span-2 md:col-span-4 lg:col-span-1 flex items-center justify-center gap-2">
            <div className={`h-2 w-2 rounded-full ${isUpdating ? "animate-pulse bg-green-400" : "bg-green-500"}`} />
            <span className="text-xs text-muted-foreground">Live</span>
          </div>
        </div>
      </div>
    </div>
  )
}
