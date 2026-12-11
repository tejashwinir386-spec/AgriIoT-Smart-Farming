import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useFarms } from "@/hooks/useFarm";
import { useReports } from "@/hooks/useReports";
import { useSensors } from "@/hooks/useSensors";
import {
  FileText,
  Plus,
  Download,
  Trash2,
  Calendar,
  BarChart3,
  TrendingUp,
  Loader2,
} from "lucide-react";
import { format } from "date-fns";

const reportTypes = [
  { value: "sensor_summary", label: "Sensor Summary", icon: BarChart3 },
  { value: "irrigation_log", label: "Irrigation Log", icon: TrendingUp },
  { value: "crop_health", label: "Crop Health Report", icon: FileText },
  { value: "monthly_overview", label: "Monthly Overview", icon: Calendar },
];

export default function Reports() {
  const { data: farms } = useFarms();
  const farm = farms?.[0];
  const { data: reports, generateReport, deleteReport, isLoading } = useReports(farm?.id);
  const { data: sensors } = useSensors(farm?.id);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    type: "",
    period_start: "",
    period_end: "",
  });

  const resetForm = () => {
    setFormData({
      title: "",
      type: "",
      period_start: "",
      period_end: "",
    });
  };

  const handleSubmit = () => {
    if (!farm || !formData.title || !formData.type) return;

    // Generate mock data based on report type
    const reportData = {
      farm_name: farm.name,
      generated_by: "AgriIoT System",
      sensors_count: sensors?.length || 0,
      metrics: sensors?.map((s) => ({
        name: s.name,
        type: s.type,
        last_reading: s.last_reading,
        unit: s.unit,
        status: s.is_active ? "active" : "inactive",
      })) || [],
    };

    generateReport.mutate({
      farm_id: farm.id,
      title: formData.title,
      type: formData.type,
      period_start: formData.period_start || undefined,
      period_end: formData.period_end || undefined,
      data: reportData,
    });

    setDialogOpen(false);
    resetForm();
  };

  const getReportTypeInfo = (type: string) => {
    return reportTypes.find((t) => t.value === type) || reportTypes[0];
  };

  const exportReport = (report: NonNullable<typeof reports>[number]) => {
    const reportContent = report.data ?? {
      title: report.title,
      type: report.type,
      generated_at: report.generated_at,
      period_start: report.period_start,
      period_end: report.period_end,
    };
    const file = new Blob([JSON.stringify(reportContent, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(file);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${report.title.replace(/[^a-z0-9-_]+/gi, "-").toLowerCase()}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="workspace-module workspace-reports">
      <main className="workspace-module-main">
        <div className="container mx-auto px-4">
          <div className="workspace-page-heading">
            <div>
              <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium mb-4">
                <FileText className="w-4 h-4" />
                Reports & Analytics
              </div>
              <h1 className="text-3xl lg:text-4xl font-bold text-foreground mb-2">
                Farm Reports
              </h1>
              <p className="text-muted-foreground">
                Generate and view detailed reports about your farm
              </p>
            </div>

            <Dialog open={dialogOpen} onOpenChange={(open) => {
              setDialogOpen(open);
              if (!open) resetForm();
            }}>
              <DialogTrigger asChild>
                <Button disabled={!farm}>
                  <Plus className="w-4 h-4 mr-2" />
                  Generate Report
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Generate New Report</DialogTitle>
                  <DialogDescription>
                    Create a new report for your farm data
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">Report Title</Label>
                    <Input
                      id="title"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      placeholder="e.g., January 2026 Overview"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Report Type</Label>
                    <Select
                      value={formData.type}
                      onValueChange={(value) => setFormData({ ...formData, type: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select report type" />
                      </SelectTrigger>
                      <SelectContent>
                        {reportTypes.map((type) => (
                          <SelectItem key={type.value} value={type.value}>
                            {type.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="start">Period Start</Label>
                      <Input
                        id="start"
                        type="date"
                        value={formData.period_start}
                        onChange={(e) => setFormData({ ...formData, period_start: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="end">Period End</Label>
                      <Input
                        id="end"
                        type="date"
                        value={formData.period_end}
                        onChange={(e) => setFormData({ ...formData, period_end: e.target.value })}
                      />
                    </div>
                  </div>
                  <Button onClick={handleSubmit} className="mt-2">
                    Generate Report
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {/* Stats */}
          <div className="workspace-report-stats grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <Card>
              <CardContent className="pt-6">
                <div className="text-2xl font-bold text-foreground">{reports?.length || 0}</div>
                <p className="text-sm text-muted-foreground">Total Reports</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-2xl font-bold text-primary">
                  {reports?.filter((r) => r.type === "sensor_summary").length || 0}
                </div>
                <p className="text-sm text-muted-foreground">Sensor Reports</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-2xl font-bold text-success">
                  {reports?.filter((r) => r.type === "crop_health").length || 0}
                </div>
                <p className="text-sm text-muted-foreground">Health Reports</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-2xl font-bold text-warning">
                  {reports?.filter((r) => r.type === "monthly_overview").length || 0}
                </div>
                <p className="text-sm text-muted-foreground">Monthly</p>
              </CardContent>
            </Card>
          </div>

          {/* Reports List */}
          {isLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : !reports?.length ? (
            <Card>
              <CardContent className="py-12 text-center">
                <FileText className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No reports yet</h3>
                <p className="text-muted-foreground mb-4">
                  Generate your first report to get insights about your farm
                </p>
                <Button onClick={() => setDialogOpen(true)} disabled={!farm}>
                  <Plus className="w-4 h-4 mr-2" />
                  Generate First Report
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="workspace-report-grid grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {reports.map((report) => {
                const typeInfo = getReportTypeInfo(report.type);
                const Icon = typeInfo.icon;
                return (
                  <Card key={report.id} className="hover:shadow-lg transition-shadow">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                            <Icon className="w-5 h-5 text-primary" />
                          </div>
                          <div>
                            <CardTitle className="text-base">{report.title}</CardTitle>
                            <CardDescription>{typeInfo.label}</CardDescription>
                          </div>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {report.period_start && report.period_end && (
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Calendar className="w-4 h-4" />
                          <span>
                            {format(new Date(report.period_start), "PP")} -{" "}
                            {format(new Date(report.period_end), "PP")}
                          </span>
                        </div>
                      )}
                      <p className="text-xs text-muted-foreground">
                        Generated: {format(new Date(report.generated_at), "PPp")}
                      </p>
                      <div className="flex gap-2 pt-2">
                        <Button variant="outline" size="sm" className="flex-1" onClick={() => exportReport(report)}>
                          <Download className="w-3 h-3 mr-1" />
                          Export
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteReport.mutate(report.id)}
                        >
                          <Trash2 className="w-4 h-4 text-destructive" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
