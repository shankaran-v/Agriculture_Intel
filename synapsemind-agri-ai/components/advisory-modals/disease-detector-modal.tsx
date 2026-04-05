"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { predictDisease } from "@/utils/api";
import { useLanguage } from "@/contexts/language-context";
import { Upload, AlertCircle, CheckCircle, Loader, AlertTriangle, Info } from "lucide-react";

export function DiseaseDetectorModal({ open, onOpenChange }: { open: boolean, onOpenChange: (o: boolean) => void }) {
  const { t } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string>("");
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string>("");
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    if (!selectedFile.type.startsWith("image/")) {
      setError("Please select a valid image file");
      setFile(null);
      setPreview("");
      return;
    }

    if (selectedFile.size > 10 * 1024 * 1024) {
      setError("File size must be less than 10 MB");
      setFile(null);
      setPreview("");
      return;
    }

    setFile(selectedFile);
    setError("");
    setResult(null);

    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreview(reader.result as string);
    };
    reader.readAsDataURL(selectedFile);
  };

  const handlePredict = async () => {
    if (!file) return;
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const res = await predictDisease(file);
      if (res.error) {
        setError(res.error);
      } else {
        setResult(res);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to detect disease. Make sure the backend is running on port 5000."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFile(null);
    setPreview("");
    setResult(null);
    setError("");
  };

  const getSeverityColor = (severity: string) => {
    const severityLower = severity?.toLowerCase() || "";
    const color: Record<string, string> = {
      'none': 'bg-green-100 text-green-800',
      'low': 'bg-blue-100 text-blue-800',
      'medium': 'bg-yellow-100 text-yellow-800',
      'high': 'bg-orange-100 text-orange-800',
      'critical': 'bg-red-100 text-red-800',
    };
    return color[severityLower] || 'bg-gray-100 text-gray-800';
  };

  const getSeverityIcon = (severity: string) => {
    const severityLower = severity?.toLowerCase() || "";
    if (severityLower === 'critical' || severityLower === 'high') return <AlertTriangle className="w-4 h-4" />;
    if (severityLower === 'none') return <CheckCircle className="w-4 h-4" />;
    return <Info className="w-4 h-4" />;
  };

  const getTranslatedSeverity = (severity: string) => {
    const severityLower = severity?.toLowerCase() || "";
    const severityMap: Record<string, string> = {
      'none': t('none') as string,
      'low': t('low') as string,
      'medium': t('medium') as string,
      'high': t('high') as string,
      'critical': t('critical') as string,
    };
    return severityMap[severityLower] || severity;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{t('cropDiseaseDetector')}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* File Upload Area */}
          {!result && (
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition cursor-pointer">
              <label className="cursor-pointer block">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <div className="flex flex-col items-center justify-center gap-2">
                  <Upload className="w-6 h-6 text-muted-foreground" />
                  <p className="font-medium">{t('clickToUpload')}</p>
                  <p className="text-xs text-muted-foreground">
                    {t('supportedFormats')}
                  </p>
                </div>
              </label>
            </div>
          )}

          {/* Image Preview */}
          {preview && (
            <div className="relative">
              <img
                src={preview}
                alt="Preview"
                className="w-full h-48 object-cover rounded-lg border"
              />
              <p className="text-xs mt-2 text-muted-foreground">
                {file?.name}
              </p>
            </div>
          )}

          {/* Error Alert */}
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Disease Detection Result */}
          {result && (
            <div className="space-y-4">
              {/* Disease Name and Confidence */}
              <Card className="border-2">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-2xl text-green-700">
                        {result.disease}
                      </CardTitle>
                      <p className="text-sm text-muted-foreground mt-1">
                        {t('diseaseIdentified')}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-3xl font-bold text-blue-600">
                        {(result.confidence * 100).toFixed(1)}%
                      </div>
                      <p className="text-xs text-muted-foreground">{t('confidence')}</p>
                    </div>
                  </div>
                </CardHeader>
              </Card>

              {/* Severity Badge */}
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">{t('severityLevel')}:</span>
                <Badge className={`${getSeverityColor(result.severity)} gap-1`}>
                  {getSeverityIcon(result.severity)}
                  {getTranslatedSeverity(result.severity)}
                </Badge>
              </div>

              {/* Symptoms */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Info className="w-4 h-4" />
                    {t('symptoms')}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm leading-relaxed text-gray-700">
                    {result.symptoms}
                  </p>
                </CardContent>
              </Card>

              {/* What You Should Do (Treatment/Solution) */}
              <Card className="border-green-200 bg-green-50 dark:bg-green-950 dark:border-green-800">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base text-green-800 dark:text-green-200 flex items-center gap-2">
                    <CheckCircle className="w-4 h-4" />
                    {t('whatYouShouldDo')}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-sm text-green-900 dark:text-green-100 space-y-2 whitespace-pre-wrap leading-relaxed">
                    {result.treatment}
                  </div>
                </CardContent>
              </Card>

              {/* Additional Steps */}
              {result.recommendation && (
                <Alert className="bg-blue-50 dark:bg-blue-950 border-blue-200 dark:border-blue-800">
                  <AlertCircle className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                  <AlertDescription className="text-blue-900 dark:text-blue-200">
                    <strong>{t('proTip')}:</strong> {t('consultExpert')}
                  </AlertDescription>
                </Alert>
              )}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-2 justify-end pt-2">
            <Button
              variant="outline"
              onClick={handleReset}
              disabled={!file && !result && !error}
            >
              Clear
            </Button>
            <Button
              onClick={handlePredict}
              disabled={!file || loading}
              className="gap-2"
            >
              {loading ? (
                <>
                  <Loader className="w-4 h-4 animate-spin" />
                  {t('analyzing')}
                </>
              ) : (
                t('detectDisease')
              )}
            </Button>
          </div>

          {/* Info Box */}
          {!result && (
            <div className="bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg p-3 text-sm">
              <p className="text-blue-900 dark:text-blue-200 font-bold">
                {t('howToGetBestResults')}
              </p>
              <ul className="text-blue-900 dark:text-blue-200 text-xs mt-2 space-y-1 ml-4">
                <li>- {t('takeCropPhoto')}</li>
                <li>- {t('ensureGoodLighting')}</li>
                <li>- {t('uploadClearPhoto')}</li>
                <li>- {t('includeFullArea')}</li>
              </ul>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
