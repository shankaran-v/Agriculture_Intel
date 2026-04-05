"use client"

import type React from "react"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Leaf, CheckCircle } from "lucide-react"
import { useLanguage } from "@/contexts/language-context"

interface CropSuitabilityModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CropSuitabilityModal({ open, onOpenChange }: CropSuitabilityModalProps) {
  const { t } = useLanguage()
  const [formData, setFormData] = useState({
    soilPH: "",
    moisture: "",
    temperature: "",
    rainfall: "",
  })
  const [showResult, setShowResult] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    // Simulate AI processing
    await new Promise((resolve) => setTimeout(resolve, 2000))

    setLoading(false)
    setShowResult(true)
  }

  const handleReset = () => {
    setFormData({ soilPH: "", moisture: "", temperature: "", rainfall: "" })
    setShowResult(false)
  }

  const handleClose = () => {
    handleReset()
    onOpenChange(false)
  }

  if (showResult) {
    return (
      <Dialog open={open} onOpenChange={handleClose}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-primary" />
              {t("cropRecommendationResult")}
            </DialogTitle>
          </DialogHeader>

          <Card className="border-primary/20 bg-primary/5">
            <CardHeader>
              <CardTitle className="text-primary">{t("recommendedCrop")}: Groundnut</CardTitle>
              <CardDescription>{t("basedOnYourSoil")}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-semibold mb-2">{t("fertilizerMix")}</h4>
                <p className="text-sm text-muted-foreground">{t("fertilizerDetails")}</p>
              </div>
              <div>
                <h4 className="font-semibold mb-2">{t("irrigationSchedule")}</h4>
                <p className="text-sm text-muted-foreground">{t("irrigationDetails")}</p>
              </div>
              <div>
                <h4 className="font-semibold mb-2">{t("potentialRisks")}</h4>
                <p className="text-sm text-muted-foreground">{t("risksDetails")}</p>
              </div>
              <div className="flex gap-2 pt-4">
                <Button className="flex-1">{t("verifyOnBlockchain")}</Button>
                <Button variant="outline" onClick={handleReset} className="bg-transparent">
                  {t("newAnalysis")}
                </Button>
              </div>
            </CardContent>
          </Card>
        </DialogContent>
      </Dialog>
    )
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Leaf className="h-5 w-5 text-primary" />
            {t("cropSuitabilityAdvisorTitle")}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="soilPH">{t("soilPHLevel")}</Label>
            <Input
              id="soilPH"
              type="number"
              step="0.1"
              min="0"
              max="14"
              placeholder="e.g., 6.5"
              value={formData.soilPH}
              onChange={(e) => setFormData({ ...formData, soilPH: e.target.value })}
              required
            />
          </div>

          <div>
            <Label htmlFor="moisture">{t("soilMoisture")}</Label>
            <Input
              id="moisture"
              type="number"
              min="0"
              max="100"
              placeholder="e.g., 25"
              value={formData.moisture}
              onChange={(e) => setFormData({ ...formData, moisture: e.target.value })}
              required
            />
          </div>

          <div>
            <Label htmlFor="temperature">{t("avgTemperature")}</Label>
            <Input
              id="temperature"
              type="number"
              placeholder="e.g., 28"
              value={formData.temperature}
              onChange={(e) => setFormData({ ...formData, temperature: e.target.value })}
              required
            />
          </div>

          <div>
            <Label htmlFor="rainfall">{t("annualRainfall")}</Label>
            <Input
              id="rainfall"
              type="number"
              placeholder="e.g., 800"
              value={formData.rainfall}
              onChange={(e) => setFormData({ ...formData, rainfall: e.target.value })}
              required
            />
          </div>

          <div className="flex gap-2 pt-4">
            <Button type="submit" disabled={loading} className="flex-1">
              {loading ? t("analyzing") : t("getRecommendation")}
            </Button>
            <Button type="button" variant="outline" onClick={handleClose} className="bg-transparent">
              {t("cancel")}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
