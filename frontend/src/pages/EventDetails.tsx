import { useEffect, useState, useCallback } from "react";
import { useParams, useLocation } from "react-router-dom";
import { getEventStatus, getUploadUrl, confirmUpload, searchPhotos,downloadAllPhotos } from "@/lib/api";
import Navbar from "@/components/Navbar";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, Search, Download, Loader2, Image, CheckCircle, Copy, Camera } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function EventDetails() {
  const { eventId } = useParams();
  const location = useLocation();
  const { event: navEvent } = (location.state as any) || {};
  const { toast } = useToast();

  const [status, setStatus] = useState<any>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [searching, setSearching] = useState(false);
  const [results, setResults] = useState<any[] | null>(null);
  const [selfiePreview, setSelfiePreview] = useState<string | null>(null);
  const [tab, setTab] = useState<"upload" | "search">("upload");

  const fetchStatus = useCallback(async () => {
    if (!eventId) return;
    try {
      const { data } = await getEventStatus(eventId);
      setStatus(data);
    } catch {}
  }, [eventId]);

  useEffect(() => {
    fetchStatus();
    const interval = setInterval(fetchStatus, 5000);
    return () => clearInterval(interval);
  }, [fetchStatus]);

  const handleUpload = async (files: FileList | null) => {
    if (!files || !eventId) return;
    setUploading(true);
    setUploadProgress(0);
    const total = files.length;

    try {
      for (let i = 0; i < total; i++) {
        const file = files[i];
        // 1. Get signed URL
        const { data } = await getUploadUrl({
          eventId,
          fileName: file.name,
          fileType: file.type,
        });

        // 2. Upload to S3
        await fetch(data.uploadUrl, {
          method: "PUT",
          body: file,
          headers: { "Content-Type": file.type },
        });

        // 3. Confirm
        await confirmUpload({ photoId: data.photoId });
        setUploadProgress(Math.round(((i + 1) / total) * 100));
      }
      toast({ title: "Upload complete!", description: `${total} photo(s) uploaded.` });
      fetchStatus();
    } catch (err: any) {
      toast({ title: "Upload failed", description: err?.message || "Error", variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  const handleSearch = async (file: File) => {
    if (!navEvent?.eventCode) return;
    setSearching(true);
    setResults(null);
    setSelfiePreview(URL.createObjectURL(file));
    try {
      const { data } = await searchPhotos(navEvent.eventCode, file);
      setResults(data.photos || []);
    } catch (err: any) {
      toast({ title: "Search failed", description: err?.response?.data?.message || "Error", variant: "destructive" });
    } finally {
      setSearching(false);
    }
  };

const downloadAll = async () => {
  if (!results || !navEvent?.eventCode) return;

  try {
    const photoIds = results.map((p) => p.photoId);

    const response = await downloadAllPhotos(
      navEvent.eventCode,
      photoIds
    );

    const blob = new Blob([response.data], {
      type: "application/zip",
    });

    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `grabpic_${navEvent.eventCode}.zip`;
    document.body.appendChild(link);
    link.click();
    link.remove();

    window.URL.revokeObjectURL(url);

  } catch (err: any) {
    toast({
      title: "Download failed",
      description: err?.response?.data?.message || "Error",
      variant: "destructive",
    });
  }
};



  const progress = status?.progress ?? 0;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="mx-auto max-w-4xl px-4 pt-24 pb-16">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-display text-2xl font-bold sm:text-3xl">{navEvent?.name || "Event"}</h1>
          <div className="mt-2 flex items-center gap-3">
            <code className="rounded-lg bg-secondary px-3 py-1 text-xs font-mono text-foreground">
              {navEvent?.eventCode}
            </code>
            <button
              onClick={() => {
                navigator.clipboard.writeText(navEvent?.eventCode || "");
                toast({ title: "Copied!" });
              }}
              className="text-muted-foreground hover:text-foreground"
            >
              <Copy className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Status */}
        <div className="glass-card mb-8 p-5">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Processing Status</span>
            <span className="flex items-center gap-1.5 font-medium">
              {status?.status === "ready" ? (
                <><CheckCircle className="h-4 w-4 text-green-500" /> Ready</>
              ) : (
                <><Loader2 className="h-4 w-4 animate-spin text-yellow-500" /> Processing</>
              )}
            </span>
          </div>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-secondary">
            <motion.div
              className="h-full gradient-bg rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
          <div className="mt-2 flex justify-between text-xs text-muted-foreground">
            <span>{status?.processedPhotos ?? 0} / {status?.totalPhotos ?? 0} photos</span>
            <span>{progress}%</span>
          </div>
        </div>

        {/* Tabs */}
        <div className="mb-6 flex gap-1 rounded-xl bg-secondary/50 p-1">
          {(["upload", "search"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-medium transition-all ${
                tab === t
                  ? "bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {t === "upload" ? <Upload className="h-4 w-4" /> : <Search className="h-4 w-4" />}
              {t === "upload" ? "Upload Photos" : "Find My Photos"}
            </button>
          ))}
        </div>

        {/* Upload Tab */}
        {tab === "upload" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-8">
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border py-16 transition-colors hover:border-primary/40">
              <input
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) => handleUpload(e.target.files)}
                disabled={uploading}
              />
              {uploading ? (
                <>
                  <Loader2 className="mb-3 h-8 w-8 animate-spin text-primary" />
                  <p className="text-sm font-medium">{uploadProgress}% uploaded</p>
                </>
              ) : (
                <>
                  <Image className="mb-3 h-8 w-8 text-muted-foreground" />
                  <p className="text-sm font-medium">Drop photos here or click to upload</p>
                  <p className="mt-1 text-xs text-muted-foreground">JPG, PNG — multiple files supported</p>
                </>
              )}
            </label>
          </motion.div>
        )}

        {/* Search Tab */}
        {tab === "search" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="glass-card p-8">
              <div className="flex flex-col items-center">
                <Camera className="mb-3 h-8 w-8 text-muted-foreground" />
                <p className="mb-4 text-sm font-medium">Upload a selfie to find your photos</p>
                <label className="gradient-bg glow-sm cursor-pointer rounded-xl px-6 py-3 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90">
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => e.target.files?.[0] && handleSearch(e.target.files[0])}
                    disabled={searching}
                  />
                  {searching ? "Searching…" : "Choose Selfie"}
                </label>
              </div>

              {selfiePreview && (
                <div className="mt-6 flex justify-center">
                  <img src={selfiePreview} alt="Selfie" className="h-24 w-24 rounded-full object-cover border-2 border-primary/30" />
                </div>
              )}
            </div>

            {/* Searching loader */}
            {searching && (
              <div className="mt-8 flex flex-col items-center">
                <div className="relative">
                  <div className="h-16 w-16 rounded-full border-2 border-primary/30 animate-ping absolute inset-0" />
                  <Loader2 className="h-16 w-16 animate-spin text-primary" />
                </div>
                <p className="mt-4 text-sm text-muted-foreground">AI is scanning photos…</p>
              </div>
            )}

            {/* Results */}
            <AnimatePresence>
              {results !== null && !searching && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-8"
                >
                  <div className="flex items-center justify-between mb-4">
                    <p className="text-sm font-medium">
                      {results.length > 0 ? `Found ${results.length} photo(s)` : "No photos found"}
                    </p>
                    {results.length > 0 && (
                      <button
                        onClick={downloadAll}
                        className="flex items-center gap-2 rounded-lg border border-border px-3 py-1.5 text-xs font-medium transition-colors hover:bg-secondary"
                      >
                        <Download className="h-3 w-3" />
                        Download All
                      </button>
                    )}
                  </div>
{results.length > 0 && (
  <div className="columns-2 sm:columns-3 lg:columns-4 gap-3 space-y-3">
    {results.map((photo, i) => (
      <motion.a
        key={photo.photoId}
        href={photo.url}
        target="_blank"
        rel="noopener"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: i * 0.04 }}
        className="group block break-inside-avoid overflow-hidden rounded-xl border border-border"
      >
        <img
          src={photo.url}
          alt=""
          className="w-full h-auto object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </motion.a>
    ))}
  </div>
)}

                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
    </div>
  );
}
