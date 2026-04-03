"use client";

import { useEffect, useRef } from "react";
import WaveSurfer from "wavesurfer.js";

type WaveformPreviewProps = {
  file: File | null;
};

export function WaveformPreview({ file }: WaveformPreviewProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!file || !containerRef.current) {
      return;
    }

    const audioUrl = URL.createObjectURL(file);
    const waveSurfer = WaveSurfer.create({
      container: containerRef.current,
      waveColor: "#94a3b8",
      progressColor: "#16a34a",
      cursorColor: "#f97316",
      height: 72,
      barWidth: 3,
      barGap: 2,
      normalize: true,
    });

    void waveSurfer.load(audioUrl);

    return () => {
      waveSurfer.destroy();
      URL.revokeObjectURL(audioUrl);
    };
  }, [file]);

  if (!file) {
    return null;
  }

  return <div ref={containerRef} className="rounded-2xl border bg-background/40 p-4" />;
}
