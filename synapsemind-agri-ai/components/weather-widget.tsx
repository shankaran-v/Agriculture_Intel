"use client"

import { useState, useEffect } from "react"
import { Cloud, CloudRain, Sun, Wind, Droplets } from "lucide-react"
import { useLanguage } from "@/contexts/language-context"
import { getUserLocation, fetchWeatherData, type WeatherInfo } from "@/lib/weather-utils"

export function WeatherWidget() {
  const { t } = useLanguage()
  const [weatherData, setWeatherData] = useState<WeatherInfo | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const loadWeather = async () => {
      try {
        setIsLoading(true)
        const location = await getUserLocation()
        const weather = await fetchWeatherData(location.latitude, location.longitude, `${location.city}, ${location.country}`)
        setWeatherData(weather)
        setError(null)
      } catch (err) {
        console.error("Failed to load weather:", err)
        setError("Location disabled")
        // Fallback to default location
        try {
          const weather = await fetchWeatherData(28.6139, 77.209, "Delhi, India")
          setWeatherData(weather)
        } catch {
          // If all fails, show error state
          setError("Weather unavailable")
        }
      } finally {
        setIsLoading(false)
      }
    }

    loadWeather()
    // Refresh weather every 10 minutes
    const interval = setInterval(loadWeather, 10 * 60 * 1000)
    return () => clearInterval(interval)
  }, [])

  const getWeatherIcon = (condition: string) => {
    switch (condition.toLowerCase()) {
      case "sunny":
        return <Sun className="h-5 w-5 text-yellow-400" />
      case "cloudy":
      case "partly cloudy":
        return <Cloud className="h-5 w-5 text-gray-400" />
      case "rainy":
        return <CloudRain className="h-5 w-5 text-blue-400" />
      default:
        return <Sun className="h-5 w-5 text-yellow-400" />
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center gap-3 px-3 py-2 rounded-lg bg-background/20 backdrop-blur-sm border border-white/20">
        <div className="animate-spin h-4 w-4 border border-primary rounded-full border-t-transparent" />
        <span className="text-xs text-muted-foreground">Loading weather...</span>
      </div>
    )
  }

  if (error || !weatherData) {
    return (
      <div className="flex items-center gap-3 px-3 py-2 rounded-lg bg-background/20 backdrop-blur-sm border border-white/20">
        <Cloud className="h-4 w-4 text-gray-400" />
        <span className="text-xs text-muted-foreground">{error || "Weather unavailable"}</span>
      </div>
    )
  }

  return (
    <div className="flex items-center gap-3 px-3 py-2 rounded-lg bg-background/20 backdrop-blur-sm border border-white/20 hover:bg-background/30 transition-colors cursor-pointer">
      <div className="flex items-center gap-2">
        {getWeatherIcon(weatherData.condition)}
        <div className="text-sm">
          <div className="font-semibold text-foreground">{weatherData.temperature}°C</div>
          <div className="text-xs text-muted-foreground">{weatherData.condition}</div>
        </div>
      </div>

      {/* Tooltip-like details on hover */}
      <div className="hidden sm:block text-xs text-muted-foreground border-l border-white/20 pl-2">
        <div className="flex items-center gap-1">
          <Droplets className="h-3 w-3" />
          <span>{weatherData.humidity}%</span>
        </div>
        <div className="flex items-center gap-1">
          <Wind className="h-3 w-3" />
          <span>{weatherData.windSpeed} km/h</span>
        </div>
      </div>
    </div>
  )
}
