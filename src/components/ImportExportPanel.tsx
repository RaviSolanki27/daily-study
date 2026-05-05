import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Download, Upload, Layers, FileText } from "lucide-react";

interface ImportExportPanelProps {
  onExport: () => void;
  onImport: (file: File, overwrite: boolean) => Promise<void>;
  importMessage: string;
  overwriteMode: boolean;
  setOverwriteMode: (value: boolean) => void;
}

export default function ImportExportPanel({
  onExport,
  onImport,
  importMessage,
  overwriteMode,
  setOverwriteMode,
}: ImportExportPanelProps) {
  const [fileName, setFileName] = useState<string>("");

  const buttonLabel = useMemo(() => (overwriteMode ? "Overwrite" : "Merge"), [overwriteMode]);

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-border bg-card p-6 shadow-sm"
    >
      <div className="flex items-center justify-between gap-3 mb-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <FileText className="h-5 w-5 text-blue-500" />
            <p className="text-sm font-medium text-muted-foreground uppercase tracking-wide">Data Management</p>
          </div>
          <h3 className="text-2xl font-bold text-foreground">Backup & Restore</h3>
          <p className="text-muted-foreground mt-1">Export your data or import from CSV</p>
        </div>
        <button
          type="button"
          onClick={onExport}
          className="inline-flex items-center gap-2 rounded-xl bg-green-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-green-600/20 transition-all hover:bg-green-500 hover:shadow-xl"
        >
          <Download className="h-4 w-4" /> Export Data
        </button>
      </div>

      <div className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-foreground mb-3">Import CSV File</label>
          <div className="rounded-xl border-2 border-dashed border-border bg-muted/30 p-6 transition-colors hover:border-blue-400 hover:bg-blue-50/50 dark:hover:bg-blue-950/50">
            <input
              type="file"
              accept="text/csv"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (!file) return;
                setFileName(file.name);
                onImport(file, overwriteMode);
              }}
              className="hidden"
              id="csv-upload"
            />
            <label htmlFor="csv-upload" className="cursor-pointer">
              <div className="flex flex-col items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 dark:bg-blue-900">
                  <Upload className="h-6 w-6 text-blue-600" />
                </div>
                <div className="text-center">
                  <p className="text-sm font-medium text-foreground">
                    {fileName || "Click to select CSV file"}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Restore your study logs from a backup
                  </p>
                </div>
              </div>
            </label>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-3">Import Mode</label>
          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setOverwriteMode(false)}
              className={`rounded-xl border-2 px-4 py-3 text-sm font-semibold transition-all ${
                !overwriteMode
                  ? "border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300"
                  : "border-border bg-card text-muted-foreground hover:border-border/80"
              }`}
            >
              <div className="flex items-center gap-2">
                <Layers className="h-4 w-4" />
                Merge Data
              </div>
              <p className="text-xs mt-1 opacity-75">Combine with existing data</p>
            </button>
            <button
              type="button"
              onClick={() => setOverwriteMode(true)}
              className={`rounded-xl border-2 px-4 py-3 text-sm font-semibold transition-all ${
                overwriteMode
                  ? "border-red-500 bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300"
                  : "border-border bg-card text-muted-foreground hover:border-border/80"
              }`}
            >
              <div className="flex items-center gap-2">
                <Upload className="h-4 w-4" />
                Overwrite Data
              </div>
              <p className="text-xs mt-1 opacity-75">Replace all existing data</p>
            </button>
          </div>
        </div>

        {importMessage && (
          <div className={`rounded-xl p-4 text-sm ${
            importMessage.includes("Successfully")
              ? "bg-green-50 text-green-800 border border-green-200 dark:bg-green-950 dark:text-green-200 dark:border-green-800"
              : "bg-red-50 text-red-800 border border-red-200 dark:bg-red-950 dark:text-red-200 dark:border-red-800"
          }`}>
            {importMessage}
          </div>
        )}
      </div>
    </motion.section>
  );
}
