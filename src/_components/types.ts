interface WebcamCaptureProps {
  onPhotoCapture?: (photo: string | null) => void;
  width?: number;
  height?: number;
}
interface DetectionResult {
  score: number;
  boundingBox: {
    xCenter: number;
    yCenter: number;
    width: number;
    height: number;
  };
}

interface Testimonial {
  name: string;
  role: string;
  location: string;
  text: string;
  tags: string[];
  trips: number;
  rating: number;
}
