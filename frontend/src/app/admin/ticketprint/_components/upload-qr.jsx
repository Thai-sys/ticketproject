"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";

export default function UploadQR({ onScan, loading }) {
  const fileRef = useRef();
  const videoRef = useRef();
  const canvasRef = useRef();
  const [cameraOpen, setCameraOpen] = useState(false);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await onScan({ file });
  };

  const stopCamera = () => {
    const stream = videoRef.current?.srcObject;
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
    }
    videoRef.current.srcObject = null;
  };

  const openCamera = async () => {
    // Nếu đang bật → tắt
    if (cameraOpen) {
      stopCamera();
      setCameraOpen(false);
      return;
    }

    // Nếu đang tắt → bật camera
    setCameraOpen(true);

    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "environment" },
    });

    videoRef.current.srcObject = stream;
    videoRef.current.play();
  };

  const takePhoto = async () => {
    const canvas = canvasRef.current;
    const video = videoRef.current;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext("2d");
    ctx.drawImage(video, 0, 0);

    canvas.toBlob(async (blob) => {
      await onScan({ file: blob });
    }, "image/jpeg");
  };

  return (
    <div className="p-5 bg-gray-900 rounded-xl border border-gray-700 shadow-lg max-w-sm space-y-4">
      <h2 className="text-lg font-semibold text-white text-center">Quét mã QR</h2>

      {/* Buttons */}
      <div className="flex justify-center gap-3">
        <Button
          onClick={() => fileRef.current.click()}
          disabled={loading}
          variant="secondary"
          className="text-sm px-4 py-2 rounded-md shadow"
        >
          Chọn ảnh
        </Button>

        <Button
          onClick={openCamera}
          disabled={loading}
          className={`text-sm px-4 py-2 rounded-md shadow ${
            cameraOpen ? "bg-red-600 hover:bg-red-700" : ""
          }`}
        >
          {cameraOpen ? "Tắt Camera" : "Camera"}
        </Button>

        <input
          type="file"
          accept="image/*"
          ref={fileRef}
          className="hidden"
          onChange={handleFileChange}
        />
      </div>

      {/* Camera section */}
      {cameraOpen && (
        <div className="space-y-3 pt-2">
          <div className="rounded-lg overflow-hidden border border-gray-700 shadow-inner bg-black flex justify-center">
            <video ref={videoRef} className="w-64 h-52 object-cover" />
          </div>

          <Button
            onClick={takePhoto}
            disabled={loading}
            className="w-full text-sm py-2 rounded-md shadow"
          >
            Chụp & Quét QR
          </Button>

          <canvas ref={canvasRef} className="hidden" />
        </div>
      )}
    </div>
  );
}
