"use client";
import { useState } from "react";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { uploadProfilePicture } from "@/actions/userActions";

interface ProfileUploadButtonProps {
  currentUser: {
    name?: string | null;
    picture?: string | null;
  };
}

export function ProfilePicUpload({ currentUser }: ProfileUploadButtonProps) {
  const [isUploading, setIsUploading] = useState(false);
  const { toast } = useToast();
  const userInitials =
    currentUser.name
      ?.split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase() || "?";

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    try {
      setIsUploading(true);
      const result = await uploadProfilePicture(formData);

      if (result.success) {
        toast({
          title: "Success",
          description: "Profile picture updated successfully",
        });
      } else {
        throw new Error(result.error);
      }
    } catch (error) {
      toast({
        title: "Error",
        description:
          error instanceof Error
            ? error.message
            : "Failed to update profile picture",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);

      event.target.value = "";
    }
  }
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative group">
        <Avatar className="w-24 h-24">
          <AvatarImage
            src={currentUser.picture || ""}
            alt={currentUser.name || "Profile picture"}
            className="object-cover w-full h-full rounded-full"
          />
          <AvatarFallback className="text-lg">{userInitials}</AvatarFallback>
        </Avatar>

        <label
          htmlFor="profile-upload"
          className="absolute inset-0 flex items-center justify-center bg-black/50 
            rounded-full opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
        >
          <span className="sr-only">Update profile picture</span>
          <User className="w-8 h-8 text-white" />
        </label>

        <input
          id="profile-upload"
          type="file"
          accept="image/jpeg,image/jpg,image/png,image/webp"
          className="hidden"
          onChange={handleFileChange}
          disabled={isUploading}
        />
      </div>

      <div className="flex flex-col items-center gap-1">
        <p className="text-sm text-muted-foreground">
          {isUploading ? "Uploading..." : "Click avatar to update"}
        </p>
        {currentUser.picture && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              const input = document.getElementById(
                "profile-upload"
              ) as HTMLInputElement;
              input.click();
            }}
            disabled={isUploading}
          >
            Change photo
          </Button>
        )}
      </div>
    </div>
  );
}
