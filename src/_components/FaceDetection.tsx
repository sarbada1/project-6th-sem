"use client";
import React, { useRef, useState, useEffect } from "react";
import Webcam from "react-webcam";
import { FaceDetector, FilesetResolver } from "@mediapipe/tasks-vision";
import { Button } from "@/components/ui/button";
import Image from "next/image";

const WebcamCapture: React.FC<WebcamCaptureProps> = ({
  onPhotoCapture,
  width = 640,
  height = 480,
}) => {
  const webcamRef = useRef<Webcam>(null);
  const detectorRef = useRef<FaceDetector>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string>();
  const [hasFace, setHasFace] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [shouldRestartDetection, setShouldRestartDetection] = useState(false);

  const animationFrameRef = useRef<number>(null);

  useEffect(() => {
    let mounted = true;
    const initializeDetector = async () => {
      try {
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
        );

        const faceDetector = await FaceDetector.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath:
              "https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite",
            delegate: "GPU",
          },
          runningMode: "VIDEO",
          minDetectionConfidence: 0.5,
        });

        if (mounted) {
          detectorRef.current = faceDetector;
          setIsLoading(false);
        }
      } catch (err) {
        console.error(err);
        if (mounted) {
          setError("Failed to initialize face detection");
          setIsLoading(false);
        }
      }
    };

    initializeDetector();

    return () => {
      mounted = false;
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  useEffect(() => {
    let mounted = true;

    const detectFaces = async () => {
      if (!detectorRef.current || !webcamRef.current?.video) return;

      const video = webcamRef.current.video;

      if (video.readyState === 4) {
        try {
          const startTimeMs = performance.now();
          const results = await detectorRef.current.detectForVideo(
            video,
            startTimeMs
          );
          if (mounted) {
            setHasFace(results.detections && results.detections.length > 0);
          }
        } catch (err) {
          console.error("Detection error:", err);
        }
      }

      if (mounted) {
        animationFrameRef.current = requestAnimationFrame(detectFaces);
      }
    };

    if (!isLoading && webcamRef.current?.video) {
      setShouldRestartDetection(false);
      detectFaces();
    }

    return () => {
      mounted = false;
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isLoading, shouldRestartDetection]);

  const capture = () => {
    if (!webcamRef.current || !hasFace) {
      alert("No face detected! Please position your face in the frame.");
      return;
    }

    const photo = webcamRef.current.getScreenshot();
    if (photo) {
      setCapturedImage(photo);
      if (onPhotoCapture) {
        onPhotoCapture(photo);
      }
    }
  };

  const resetCapture = () => {
    if (onPhotoCapture) {
      onPhotoCapture(null);
    }
    setCapturedImage(null);
    setHasFace(false);
    setShouldRestartDetection(true);
  };
  if (error) return <div>Error: {error}</div>;

  if (isLoading) return <div>Loading face detection model...</div>;

  return (
    <div className="flex flex-col items-center gap-4">
      {capturedImage ? (
        <>
          <Image
            src={capturedImage}
            alt="Captured"
            width={width}
            height={height}
            style={{ height: "auto" }}
          />
          <Button style={{ maxWidth: width }} onClick={resetCapture}>
            Take Another Photo
          </Button>
        </>
      ) : (
        <>
          <Webcam
            ref={webcamRef}
            audio={false}
            width={width}
            height={height}
            screenshotFormat="image/jpeg"
            videoConstraints={{
              width,
              height,
              facingMode: "user",
            }}
            mirrored={true}
          />
          <Button
            style={{ maxWidth: width }}
            onClick={capture}
            disabled={!hasFace}
          >
            {hasFace ? "Take Photo" : "No Face Detected"}
          </Button>
        </>
      )}
    </div>
  );
};

export default WebcamCapture;
