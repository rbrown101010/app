import { useState, useRef, useCallback, useEffect } from "react";
import { Upload, Download, ChevronRight, Smartphone, X, Check, Type } from "lucide-react";
import { cn } from "@/lib/utils";

const DEVICE_PRESETS = {
  "iphone-6.5": { name: "iPhone 6.5\"", output: { width: 1242, height: 2688 }, required: true },
  "iphone-6.9": { name: "iPhone 6.9\"", output: { width: 1320, height: 2868 }, required: true },
  "iphone-6.7": { name: "iPhone 6.7\"", output: { width: 1290, height: 2796 }, required: false },
  "iphone-6.5-alt": { name: "iPhone 6.5\" (Alt)", output: { width: 1284, height: 2778 }, required: false },
  "iphone-6.1": { name: "iPhone 6.1\"", output: { width: 1170, height: 2532 }, required: false },
  "ipad-13": { name: "iPad 13\"", output: { width: 2064, height: 2752 }, required: true },
  "ipad-12.9": { name: "iPad 12.9\"", output: { width: 2048, height: 2732 }, required: false },
} as const;

type DeviceKey = keyof typeof DEVICE_PRESETS;
type Step = "upload" | "settings" | "text" | "done";

interface ImageItem {
  file: File;
  preview: string;
  converted?: string;
  caption: string;
}

const BACKGROUNDS = [
  "#000000", "#ffffff", "#0f172a", "#1e293b",
  "#0a84ff", "#6366f1", "#a855f7", "#ec4899",
  "#f43f5e", "#f97316", "#22c55e", "#14b8a6"
];

const FRAME_COLORS = [
  { name: "Black", value: "#000000" },
  { name: "Silver", value: "#e5e5e5" },
  { name: "Gold", value: "#d4af37" },
  { name: "Space Gray", value: "#4a4a4a" },
];

const Index = () => {
  const [step, setStep] = useState<Step>("upload");
  const [images, setImages] = useState<ImageItem[]>([]);
  const [selectedDevice, setSelectedDevice] = useState<DeviceKey>("iphone-6.5");
  const [backgroundColor, setBackgroundColor] = useState("#000000");
  const [frameColor, setFrameColor] = useState("#000000");
  const [isProcessing, setIsProcessing] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dropZoneRef = useRef<HTMLDivElement>(null);

  const handleFileSelect = useCallback((files: FileList | null) => {
    if (!files) return;
    const newImages: ImageItem[] = Array.from(files)
      .filter(file => file.type.startsWith("image/"))
      .map(file => ({
        file,
        preview: URL.createObjectURL(file),
        caption: ""
      }));
    setImages(prev => [...prev, ...newImages]);
  }, []);

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    // Only set dragging to false if we're leaving the drop zone entirely
    if (dropZoneRef.current && !dropZoneRef.current.contains(e.relatedTarget as Node)) {
      setIsDragging(false);
    }
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      handleFileSelect(files);
    }
  }, [handleFileSelect]);

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  const drawRoundedRect = (
    ctx: CanvasRenderingContext2D,
    x: number, y: number, width: number, height: number, radius: number
  ) => {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  };

  const generateMockups = async () => {
    setIsProcessing(true);
    const device = DEVICE_PRESETS[selectedDevice];
    const updated = [...images];

    for (let i = 0; i < updated.length; i++) {
      const item = updated[i];
      const img = new Image();

      await new Promise<void>((resolve) => {
        img.onload = () => {
          const canvas = document.createElement("canvas");
          canvas.width = device.output.width;
          canvas.height = device.output.height;
          const ctx = canvas.getContext("2d")!;

          // Background
          ctx.fillStyle = backgroundColor;
          ctx.fillRect(0, 0, canvas.width, canvas.height);

          // Caption space
          const hasCaption = item.caption.trim().length > 0;
          const captionHeight = hasCaption ? canvas.height * 0.12 : 0;
          const availableHeight = canvas.height - captionHeight;

          // Draw caption
          if (hasCaption) {
            ctx.fillStyle = "#ffffff";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            const fontSize = Math.floor(canvas.width * 0.06);
            ctx.font = `600 ${fontSize}px -apple-system, BlinkMacSystemFont, sans-serif`;

            const maxWidth = canvas.width * 0.85;
            const words = item.caption.split(' ');
            const lines: string[] = [];
            let currentLine = '';

            for (const word of words) {
              const testLine = currentLine ? `${currentLine} ${word}` : word;
              if (ctx.measureText(testLine).width > maxWidth && currentLine) {
                lines.push(currentLine);
                currentLine = word;
              } else {
                currentLine = testLine;
              }
            }
            if (currentLine) lines.push(currentLine);

            const lineHeight = fontSize * 1.3;
            const textStartY = (captionHeight - lines.length * lineHeight) / 2 + fontSize / 2;
            lines.forEach((line, idx) => {
              ctx.fillText(line, canvas.width / 2, textStartY + idx * lineHeight);
            });
          }

          // Phone frame
          const imgRatio = img.width / img.height;
          const bezelThickness = canvas.width * 0.025;
          const cornerRadius = canvas.width * 0.12;

          const maxFrameHeight = availableHeight * 0.88;
          const maxFrameWidth = canvas.width * 0.85;

          let screenHeight = maxFrameHeight - bezelThickness * 2;
          let screenWidth = screenHeight * imgRatio;

          if (screenWidth > maxFrameWidth - bezelThickness * 2) {
            screenWidth = maxFrameWidth - bezelThickness * 2;
            screenHeight = screenWidth / imgRatio;
          }

          const frameWidth = screenWidth + bezelThickness * 2;
          const frameHeight = screenHeight + bezelThickness * 2;
          const frameX = (canvas.width - frameWidth) / 2;
          const frameY = captionHeight + (availableHeight - frameHeight) / 2;

          // Shadow
          ctx.shadowColor = "rgba(0,0,0,0.3)";
          ctx.shadowBlur = 40;
          ctx.shadowOffsetY = 20;
          ctx.fillStyle = frameColor;
          drawRoundedRect(ctx, frameX, frameY, frameWidth, frameHeight, cornerRadius);
          ctx.fill();
          ctx.shadowColor = "transparent";

          // Frame highlight
          ctx.strokeStyle = "rgba(255,255,255,0.15)";
          ctx.lineWidth = 2;
          drawRoundedRect(ctx, frameX, frameY, frameWidth, frameHeight, cornerRadius);
          ctx.stroke();

          // Screen
          const screenX = frameX + bezelThickness;
          const screenY = frameY + bezelThickness;
          const innerRadius = cornerRadius - bezelThickness * 0.8;

          ctx.save();
          drawRoundedRect(ctx, screenX, screenY, screenWidth, screenHeight, Math.max(0, innerRadius));
          ctx.clip();
          ctx.drawImage(img, screenX, screenY, screenWidth, screenHeight);
          ctx.restore();

          updated[i] = { ...item, converted: canvas.toDataURL("image/png") };
          resolve();
        };
        img.src = item.preview;
      });
    }

    setImages(updated);
    setIsProcessing(false);
    setStep("text");
  };

  const regenerateImage = async (index: number, captionOverride?: string): Promise<string> => {
    const device = DEVICE_PRESETS[selectedDevice];
    const item = images[index];
    const caption = captionOverride !== undefined ? captionOverride : item.caption;

    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = device.output.width;
        canvas.height = device.output.height;
        const ctx = canvas.getContext("2d")!;

        ctx.fillStyle = backgroundColor;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        const hasCaption = caption.trim().length > 0;
        const captionHeight = hasCaption ? canvas.height * 0.12 : 0;
        const availableHeight = canvas.height - captionHeight;

        if (hasCaption) {
          ctx.fillStyle = "#ffffff";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          const fontSize = Math.floor(canvas.width * 0.06);
          ctx.font = `600 ${fontSize}px -apple-system, BlinkMacSystemFont, sans-serif`;

          const maxWidth = canvas.width * 0.85;
          const words = caption.split(' ');
          const lines: string[] = [];
          let currentLine = '';

          for (const word of words) {
            const testLine = currentLine ? `${currentLine} ${word}` : word;
            if (ctx.measureText(testLine).width > maxWidth && currentLine) {
              lines.push(currentLine);
              currentLine = word;
            } else {
              currentLine = testLine;
            }
          }
          if (currentLine) lines.push(currentLine);

          const lineHeight = fontSize * 1.3;
          const textStartY = (captionHeight - lines.length * lineHeight) / 2 + fontSize / 2;
          lines.forEach((line, idx) => {
            ctx.fillText(line, canvas.width / 2, textStartY + idx * lineHeight);
          });
        }

        const imgRatio = img.width / img.height;
        const bezelThickness = canvas.width * 0.025;
        const cornerRadius = canvas.width * 0.12;

        const maxFrameHeight = availableHeight * 0.88;
        const maxFrameWidth = canvas.width * 0.85;

        let screenHeight = maxFrameHeight - bezelThickness * 2;
        let screenWidth = screenHeight * imgRatio;

        if (screenWidth > maxFrameWidth - bezelThickness * 2) {
          screenWidth = maxFrameWidth - bezelThickness * 2;
          screenHeight = screenWidth / imgRatio;
        }

        const frameWidth = screenWidth + bezelThickness * 2;
        const frameHeight = screenHeight + bezelThickness * 2;
        const frameX = (canvas.width - frameWidth) / 2;
        const frameY = captionHeight + (availableHeight - frameHeight) / 2;

        ctx.shadowColor = "rgba(0,0,0,0.3)";
        ctx.shadowBlur = 40;
        ctx.shadowOffsetY = 20;
        ctx.fillStyle = frameColor;
        drawRoundedRect(ctx, frameX, frameY, frameWidth, frameHeight, cornerRadius);
        ctx.fill();
        ctx.shadowColor = "transparent";

        ctx.strokeStyle = "rgba(255,255,255,0.15)";
        ctx.lineWidth = 2;
        drawRoundedRect(ctx, frameX, frameY, frameWidth, frameHeight, cornerRadius);
        ctx.stroke();

        const screenX = frameX + bezelThickness;
        const screenY = frameY + bezelThickness;
        const innerRadius = cornerRadius - bezelThickness * 0.8;

        ctx.save();
        drawRoundedRect(ctx, screenX, screenY, screenWidth, screenHeight, Math.max(0, innerRadius));
        ctx.clip();
        ctx.drawImage(img, screenX, screenY, screenWidth, screenHeight);
        ctx.restore();

        const convertedUrl = canvas.toDataURL("image/png");

        setImages(prev => {
          const updated = [...prev];
          updated[index] = { ...updated[index], caption, converted: convertedUrl };
          return updated;
        });

        resolve(convertedUrl);
      };
      img.src = item.preview;
    });
  };

  const updateCaption = (index: number, caption: string) => {
    setImages(prev => {
      const updated = [...prev];
      updated[index] = { ...updated[index], caption };
      return updated;
    });
  };

  const downloadAll = () => {
    images.forEach((img, i) => {
      if (img.converted) {
        const link = document.createElement("a");
        link.href = img.converted;
        link.download = `screenshot_${i + 1}_${selectedDevice}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    });
  };

  const currentDevice = DEVICE_PRESETS[selectedDevice];

  return (
    <div className="min-h-screen bg-[#09090b] text-white">
      {/* Header */}
      <div className="border-b border-white/5">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center">
              <Smartphone className="w-4 h-4" />
            </div>
            <span className="font-semibold">Screenshot Converter</span>
          </div>

          {/* Progress */}
          <div className="flex items-center gap-2 text-sm">
            {["upload", "settings", "text", "done"].map((s, i) => (
              <div key={s} className="flex items-center gap-2">
                <div className={cn(
                  "w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium transition-all",
                  step === s ? "bg-blue-500 text-white" :
                  ["upload", "settings", "text", "done"].indexOf(step) > i
                    ? "bg-white/20 text-white" : "bg-white/5 text-white/30"
                )}>
                  {["upload", "settings", "text", "done"].indexOf(step) > i ? (
                    <Check className="w-3 h-3" />
                  ) : i + 1}
                </div>
                {i < 3 && <div className="w-8 h-px bg-white/10" />}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-10">
        {/* Step 1: Upload */}
        {step === "upload" && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-semibold mb-2">Upload Screenshots</h1>
              <p className="text-white/50">Add the screenshots you want to convert into phone mockups.</p>
            </div>

            {images.length === 0 ? (
              <div
                ref={dropZoneRef}
                onClick={() => fileInputRef.current?.click()}
                onDragEnter={handleDragEnter}
                onDragLeave={handleDragLeave}
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                className={cn(
                  "border-2 border-dashed rounded-2xl p-16 text-center cursor-pointer transition-all",
                  isDragging
                    ? "border-blue-500 bg-blue-500/10 scale-[1.02]"
                    : "border-white/10 hover:border-white/20 hover:bg-white/[0.02]"
                )}
              >
                <Upload className={cn(
                  "w-10 h-10 mx-auto mb-4 transition-colors",
                  isDragging ? "text-blue-400" : "text-white/30"
                )} />
                <p className="text-lg font-medium mb-1">
                  {isDragging ? "Drop your images here" : "Drop screenshots here"}
                </p>
                <p className="text-sm text-white/40">or click to browse</p>
              </div>
            ) : (
              <div
                className="space-y-4"
                onDragEnter={handleDragEnter}
                onDragLeave={handleDragLeave}
                onDragOver={handleDragOver}
                onDrop={handleDrop}
              >
                {isDragging && (
                  <div className="border-2 border-dashed border-blue-500 bg-blue-500/10 rounded-xl p-8 text-center">
                    <Upload className="w-8 h-8 mx-auto mb-2 text-blue-400" />
                    <p className="text-blue-400 font-medium">Drop to add more images</p>
                  </div>
                )}
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
                  {images.map((img, i) => (
                    <div key={i} className="relative group aspect-[9/16] rounded-xl overflow-hidden bg-white/5">
                      <img src={img.preview} alt="" className="w-full h-full object-cover" />
                      <button
                        onClick={() => removeImage(i)}
                        className="absolute top-2 right-2 w-6 h-6 rounded-full bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="aspect-[9/16] rounded-xl border-2 border-dashed border-white/10 flex items-center justify-center text-white/30 hover:border-white/20 hover:text-white/50 transition-all"
                  >
                    <Upload className="w-6 h-6" />
                  </button>
                </div>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => handleFileSelect(e.target.files)}
              className="hidden"
            />

            {images.length > 0 && (
              <button
                onClick={() => setStep("settings")}
                className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-500 font-medium flex items-center justify-center gap-2 transition-all"
              >
                Continue
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        )}

        {/* Step 2: Settings */}
        {step === "settings" && (
          <div className="space-y-8">
            <div>
              <h1 className="text-2xl font-semibold mb-2">Customize Mockup</h1>
              <p className="text-white/50">Choose device size, background, and frame color.</p>
            </div>

            {/* Device */}
            <div>
              <label className="text-sm text-white/60 mb-3 block">Device Size</label>
              <div className="flex flex-wrap gap-2">
                {Object.entries(DEVICE_PRESETS).map(([key, device]) => (
                  <button
                    key={key}
                    onClick={() => setSelectedDevice(key as DeviceKey)}
                    className={cn(
                      "px-4 py-2 rounded-lg text-sm transition-all",
                      selectedDevice === key
                        ? "bg-blue-600 text-white"
                        : "bg-white/5 text-white/60 hover:bg-white/10"
                    )}
                  >
                    {device.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Background */}
            <div>
              <label className="text-sm text-white/60 mb-3 block">Background Color</label>
              <div className="flex flex-wrap gap-2">
                {BACKGROUNDS.map((color) => (
                  <button
                    key={color}
                    onClick={() => setBackgroundColor(color)}
                    className={cn(
                      "w-10 h-10 rounded-xl transition-all border-2",
                      backgroundColor === color ? "border-white scale-110" : "border-transparent hover:scale-105"
                    )}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>

            {/* Frame */}
            <div>
              <label className="text-sm text-white/60 mb-3 block">Phone Frame Color</label>
              <div className="flex flex-wrap gap-2">
                {FRAME_COLORS.map((color) => (
                  <button
                    key={color.value}
                    onClick={() => setFrameColor(color.value)}
                    className={cn(
                      "px-4 py-2 rounded-lg text-sm transition-all flex items-center gap-2",
                      frameColor === color.value
                        ? "bg-white/15 text-white"
                        : "bg-white/5 text-white/60 hover:bg-white/10"
                    )}
                  >
                    <div className="w-4 h-4 rounded-full border border-white/20" style={{ backgroundColor: color.value }} />
                    {color.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Preview */}
            <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5">
              <div className="text-xs text-white/40 mb-1">Output</div>
              <div className="text-sm">{currentDevice.output.width} × {currentDevice.output.height}px • PNG</div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setStep("upload")}
                className="px-6 py-3 rounded-xl bg-white/5 hover:bg-white/10 font-medium transition-all"
              >
                Back
              </button>
              <button
                onClick={generateMockups}
                disabled={isProcessing}
                className="flex-1 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 font-medium flex items-center justify-center gap-2 transition-all disabled:opacity-50"
              >
                {isProcessing ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    Generate Mockups
                    <ChevronRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Add Text */}
        {step === "text" && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-semibold mb-2">Add Captions</h1>
              <p className="text-white/50">Add text that appears above the phone in each screenshot.</p>
            </div>

            {/* Caption tip banner */}
            <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4 flex items-start gap-3">
              <Type className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm text-blue-200 font-medium">Add captions to highlight features</p>
                <p className="text-sm text-blue-300/60">Captions appear above the phone mockup and help showcase your app's key features.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {images.map((img, i) => (
                <div key={i} className="space-y-3">
                  <div
                    className="relative aspect-[9/16] rounded-xl overflow-hidden border border-white/10"
                  >
                    <img src={img.converted} alt="" className="w-full h-full object-contain bg-[#111]" />
                    {img.caption && (
                      <div className="absolute top-2 left-2 right-2 bg-green-500/20 backdrop-blur-sm rounded-lg px-2 py-1">
                        <p className="text-xs text-green-400 font-medium truncate">Caption added</p>
                      </div>
                    )}
                  </div>

                  {/* Always visible caption input */}
                  <div className="space-y-2 bg-white/5 rounded-xl p-3 border border-white/10">
                    <label className="text-xs text-white/60 font-medium flex items-center gap-1.5">
                      <Type className="w-3 h-3" />
                      Caption for Screenshot {i + 1}
                    </label>
                    <input
                      type="text"
                      value={img.caption}
                      onChange={(e) => updateCaption(i, e.target.value)}
                      placeholder="e.g., Track your progress effortlessly"
                      className="w-full px-3 py-2.5 rounded-lg bg-white/5 border border-white/10 text-sm placeholder:text-white/30 focus:outline-none focus:border-blue-500 focus:bg-white/10 transition-all"
                    />
                    <button
                      onClick={() => regenerateImage(i, img.caption)}
                      disabled={!img.caption.trim() && !images[i].caption}
                      className={cn(
                        "w-full py-2 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2",
                        img.caption.trim()
                          ? "bg-blue-600 hover:bg-blue-500 text-white"
                          : "bg-white/5 text-white/30 cursor-not-allowed"
                      )}
                    >
                      <Check className="w-3.5 h-3.5" />
                      {img.caption.trim() ? "Apply Caption" : "Enter a caption"}
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setStep("settings")}
                className="px-6 py-3 rounded-xl bg-white/5 hover:bg-white/10 font-medium transition-all"
              >
                Back
              </button>
              <button
                onClick={() => {
                  downloadAll();
                  setStep("done");
                }}
                className="flex-1 py-3 rounded-xl bg-green-600 hover:bg-green-500 font-medium flex items-center justify-center gap-2 transition-all"
              >
                <Download className="w-4 h-4" />
                Download All
              </button>
            </div>
          </div>
        )}

        {/* Step 4: Done */}
        {step === "done" && (
          <div className="text-center py-16 space-y-6">
            <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center mx-auto">
              <Check className="w-8 h-8 text-green-500" />
            </div>
            <div>
              <h1 className="text-2xl font-semibold mb-2">Downloads Complete</h1>
              <p className="text-white/50">{images.length} mockup{images.length !== 1 ? "s" : ""} saved to your device.</p>
            </div>
            <div className="flex gap-3 justify-center">
              <button
                onClick={downloadAll}
                className="px-6 py-3 rounded-xl bg-white/5 hover:bg-white/10 font-medium transition-all flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                Download Again
              </button>
              <button
                onClick={() => {
                  setImages([]);
                  setStep("upload");
                }}
                className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 font-medium transition-all"
              >
                Start Over
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Index;
