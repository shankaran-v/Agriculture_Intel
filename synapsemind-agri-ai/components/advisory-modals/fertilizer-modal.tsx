"use client"

import type React from "react"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Beaker, CheckCircle } from "lucide-react"
import { useLanguage } from "@/contexts/language-context"

interface FertilizerModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function FertilizerModal({ open, onOpenChange }: FertilizerModalProps) {
  const { t } = useLanguage()
  const [formData, setFormData] = useState({
    cropType: "",
    growthStage: "",
    soilType: "",
    fieldSize: "",
  })
  const [showResult, setShowResult] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    await new Promise((resolve) => setTimeout(resolve, 2000))
    setLoading(false)
    setShowResult(true)
  }

  const handleReset = () => {
    setFormData({ cropType: "", growthStage: "", soilType: "", fieldSize: "" })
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
              <CheckCircle className="h-5 w-5 text-secondary" />
              {t("fertilizerPlanResult")}
            </DialogTitle>
          </DialogHeader>

          <Card className="border-secondary/20 bg-secondary/5">
            <CardHeader>
              <CardTitle className="text-secondary">{t("customFertilizerPlan")}</CardTitle>
              <CardDescription>
                {t("optimizedFor")} {formData.cropType} {t("atStage")} {formData.growthStage} {t("stage")}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-semibold mb-2">{t("primaryApplication")}</h4>
                <p className="text-sm text-muted-foreground">{t("primaryApplicationDetails")}</p>
              </div>
              <div>
                <h4 className="font-semibold mb-2">{t("secondaryApplication")}</h4>
                <p className="text-sm text-muted-foreground">{t("secondaryApplicationDetails")}</p>
              </div>
              <div>
                <h4 className="font-semibold mb-2">{t("micronutrients")}</h4>
                <p className="text-sm text-muted-foreground">{t("micronutrientsDetails")}</p>
              </div>
              <div className="flex gap-2 pt-4">
                <Button className="flex-1">{t("verifyOnBlockchain")}</Button>
                <Button variant="outline" onClick={handleReset} className="bg-transparent">
                  {t("newPlan")}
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
            <Beaker className="h-5 w-5 text-secondary" />
            {t("fertilizerAdvisorTitle")}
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
            <Label htmlFor="growthStage">{t("growthStage")}</Label>
            <Select
              value={formData.growthStage}
              onValueChange={(value) => setFormData({ ...formData, growthStage: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder={t("selectGrowthStage")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="seedling">{t("seedling")}</SelectItem>
                <SelectItem value="vegetative">{t("vegetative")}</SelectItem>
                <SelectItem value="flowering">{t("flowering")}</SelectItem>
                <SelectItem value="fruiting">{t("fruiting")}</SelectItem>
                <SelectItem value="maturity">{t("maturity")}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="soilType">{t("soilType")}</Label>
            <Select value={formData.soilType} onValueChange={(value) => setFormData({ ...formData, soilType: value })}>
              <SelectTrigger>
                <SelectValue placeholder={t("selectSoilType")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="clay">{t("clay")}</SelectItem>
                <SelectItem value="sandy">{t("sandy")}</SelectItem>
                <SelectItem value="loamy">{t("loamy")}</SelectItem>
                <SelectItem value="silt">{t("silt")}</SelectItem>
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

          <div className="flex gap-2 pt-4">
            <Button type="submit" disabled={loading} className="flex-1">
              {loading ? t("creatingPlan") : t("getFertilizerPlan")}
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
