"use client"

import type React from "react"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { TrendingUp, CheckCircle } from "lucide-react"
import { useLanguage } from "@/contexts/language-context"

interface YieldPredictorModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function YieldPredictorModal({ open, onOpenChange }: YieldPredictorModalProps) {
  const { t } = useLanguage()
  const [formData, setFormData] = useState({
    cropType: "",
    fieldSize: "",
    plantingDate: "",
    irrigationType: "",
    fertilizer: "",
  })
  const [showResult, setShowResult] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    await new Promise((resolve) => setTimeout(resolve, 2500))
    setLoading(false)
    setShowResult(true)
  }

  const handleReset = () => {
    setFormData({ cropType: "", fieldSize: "", plantingDate: "", irrigationType: "", fertilizer: "" })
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
              <CheckCircle className="h-5 w-5 text-accent" />
              {t("yieldPredictionResult")}
            </DialogTitle>
          </DialogHeader>

          <Card className="border-accent/20 bg-accent/5">
            <CardHeader>
              <CardTitle className="text-accent">{t("predictedYield")}: 3.2 tons/hectare</CardTitle>
              <CardDescription>{t("basedOnCurrentConditions")}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-semibold mb-2">{t("yieldBreakdown")}</h4>
                <p className="text-sm text-muted-foreground">
                  {t("expectedTotalHarvest")}: {(Number.parseFloat(formData.fieldSize) * 3.2).toFixed(1)} tons
                </p>
              </div>
              <div>
                <h4 className="font-semibold mb-2">{t("confidenceLevel")}</h4>
                <p className="text-sm text-muted-foreground">
                  {t("accuracyBased")}
                </p>
              </div>
              <div>
                <h4 className="font-semibold mb-2">{t("optimizationTips")}</h4>
                <p className="text-sm text-muted-foreground">
                  {t("increaseIrrigation")}
                </p>
              </div>
              <div className="flex gap-2 pt-4">
                <Button className="flex-1">{t("verifyOnBlockchain")}</Button>
                <Button variant="outline" onClick={handleReset} className="bg-transparent">
                  {t("newPrediction")}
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
            <TrendingUp className="h-5 w-5 text-accent" />
            {t("yieldPredictorTitle")}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="cropType">{t("cropType")}</Label>
            <Select value={formData.cropType} onValueChange={(value) => setFormData({ ...formData, cropType: value })}>
              <SelectTrigger>
                <SelectValue placeholder={t("selectCropType")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="rice">{t("rice")}</SelectItem>
                <SelectItem value="wheat">{t("wheat")}</SelectItem>
                <SelectItem value="corn">{t("corn")}</SelectItem>
                <SelectItem value="groundnut">{t("groundnut")}</SelectItem>
                <SelectItem value="cotton">{t("cotton")}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="fieldSize">{t("fieldSizeHectares")}</Label>
            <Input
              id="fieldSize"
              type="number"
              step="0.1"
              min="0"
              placeholder="e.g., 2.5"
              value={formData.fieldSize}
              onChange={(e) => setFormData({ ...formData, fieldSize: e.target.value })}
              required
            />
          </div>

          <div>
            <Label htmlFor="plantingDate">{t("plantingDate")}</Label>
            <Input
              id="plantingDate"
              type="date"
              value={formData.plantingDate}
              onChange={(e) => setFormData({ ...formData, plantingDate: e.target.value })}
              required
            />
          </div>

          <div>
            <Label htmlFor="irrigationType">{t("irrigationType")}</Label>
            <Select
              value={formData.irrigationType}
              onValueChange={(value) => setFormData({ ...formData, irrigationType: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder={t("selectIrrigationType")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="drip">{t("drip")}</SelectItem>
                <SelectItem value="sprinkler">{t("sprinkler")}</SelectItem>
                <SelectItem value="flood">{t("flood")}</SelectItem>
                <SelectItem value="rainfed">{t("rainfed")}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="fertilizer">{t("fertilizerUsed")}</Label>
            <Select
              value={formData.fertilizer}
              onValueChange={(value) => setFormData({ ...formData, fertilizer: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder={t("selectFertilizerType")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="organic">{t("organic")}</SelectItem>
                <SelectItem value="npk">{t("npk")}</SelectItem>
                <SelectItem value="urea">{t("urea")}</SelectItem>
                <SelectItem value="mixed">{t("mixed")}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex gap-2 pt-4">
            <Button type="submit" disabled={loading} className="flex-1">
              {loading ? t("predictingYield") : t("predictYield")}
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
