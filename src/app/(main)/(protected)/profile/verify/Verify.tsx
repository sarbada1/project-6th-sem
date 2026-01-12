"use client";
import WebcamCapture from "@/_components/FaceDetection";
import { uploadVerificationFiles } from "@/actions/userActions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { Upload, X } from "lucide-react";
import Image from "next/image";
import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
interface ImageUploadProps {
  className?: string;
  onChange: (file: File | null) => void;
  maxWidth?: number;
}
const maxWidth = 540;
function Verify() {
  const { toast } = useToast();

  const [file, setFile] = useState<File | null>(null);
  const [webcamImage, setWebcamImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const handleUpload = async () => {
    if (!file || !webcamImage) {
      toast({
        title: "File or webcam image is missing",
        variant: "destructive",
      });
      return;
    }
    try {
      setIsLoading(true);
      const webcamFile = await fetch(webcamImage)
        .then((res) => res.blob())
        .then(
          (blob) => new File([blob], "webcam-photo.jpg", { type: "image/jpeg" })
        );
      const formData = new FormData();
      formData.append("idPhoto", file);
      formData.append("webcamPhoto", webcamFile);

      const result = await uploadVerificationFiles(formData);
      if (result.success) {
        toast({
          title: "Verification files uploaded successfully",
          variant: "default",
        });
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      console.error("Error during upload:", error);
      toast({
        title: "Upload failed",
        description:
          error instanceof Error ? error.message : "Unknown error occurred",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <WebcamCapture
        width={maxWidth}
        onPhotoCapture={(e) => {
          setWebcamImage(e);
        }}
      />
      <br />
      <div className="flex justify-center items-center flex-col">
        <ImageUpload maxWidth={maxWidth} className="" onChange={setFile} />
        <Button
          onClick={handleUpload}
          className={`mt-4 max-w-[${maxWidth}px]`}
          disabled={!file || !webcamImage}
        >
          Send for verification
        </Button>
      </div>
    </>
  );
}

export function ImageUpload({
  className,
  onChange,
  maxWidth = 200,
}: ImageUploadProps) {
  const [preview, setPreview] = useState<string | null>(null);

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      const file = acceptedFiles[0];
      onChange(file);
      setPreview(URL.createObjectURL(file));
    },
    [onChange]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "image/*": [],
    },
    maxFiles: 1,
  });

  const removeImage = useCallback(() => {
    setPreview(null);
    onChange(null);
  }, [onChange]);

  return (
    <div className={cn("space-y-4", className)}>
      <div
        {...getRootProps()}
        className={cn(
          "border-2 border-dashed rounded-lg p-4 text-center cursor-pointer",
          isDragActive ? "border-primary" : "border-muted-foreground",
          preview && "border-none p-0"
        )}
      >
        <Input {...getInputProps()} />
        {preview ? (
          <div className="relative">
            <Image
              src={preview}
              width={maxWidth}
              height={200}
              alt="Preview"
              className="max-w-full h-auto rounded-lg"
            />
            <Button
              variant="destructive"
              size="icon"
              className="absolute top-2 right-2"
              onClick={(e) => {
                e.stopPropagation();
                removeImage();
              }}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        ) : (
          <div className="space-y-2">
            <Upload className="mx-auto h-8 w-8 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
              Drag & drop your photo id here, or click to select one
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Verify;
