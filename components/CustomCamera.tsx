import React, { useState, useRef, useEffect } from "react";

interface Props {
  onCapture: (dataUrl: string) => void;
  onClose: () => void;
}

const CustomCamera: React.FC<Props> = ({ onCapture, onClose }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [facingMode, setFacingMode] = useState<"user" | "environment">("environment");

  useEffect(() => {
    startCamera();
  }, [facingMode]);

  const startCamera = async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      alert("Camera not supported on this device");
      return;
    }

    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode }
    });

    if (videoRef.current) {
      videoRef.current.srcObject = stream;
      await videoRef.current.play();
    }
  };

  const flipCamera = () => {
    setFacingMode(prev => (prev === "user" ? "environment" : "user"));
  };

  const captureImage = () => {
    if (canvasRef.current && videoRef.current) {
      const canvas = canvasRef.current;
      const video = videoRef.current;

      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(video, 0, 0);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
        onCapture(dataUrl);
      }
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-90 flex flex-col items-center justify-center z-50">
      <video ref={videoRef} className="w-full max-w-sm rounded-lg" />

      <canvas ref={canvasRef} className="hidden" />

      <div className="flex gap-4 mt-6">
        <button
          onClick={flipCamera}
          className="px-4 py-2 bg-gray-700 text-white rounded-lg"
        >
          🔄 Flip
        </button>

        <button
          onClick={captureImage}
          className="px-4 py-2 bg-green-500 text-white rounded-lg"
        >
          📸 Capture
        </button>

        <button
          onClick={onClose}
          className="px-4 py-2 bg-red-500 text-white rounded-lg"
        >
          ✖ Close
        </button>
      </div>
    </div>
  );
};

export default CustomCamera;
