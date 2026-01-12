"use client";

import { updateProfileInfo } from "@/actions/userActions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { format } from "date-fns";
import {
  Calendar,
  Check,
  Mail,
  Pencil,
  User,
  UserCircle2,
  VerifiedIcon,
  X,
} from "lucide-react";
import { useState } from "react";
import { ChangePassword } from "./ChangePassword";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";

type EditableFieldProps = {
  label: string;
  canEdit?: boolean;
  value: string | number | Date | null;
  onSave: (value: string | number | Date | null) => void;
  type: "text" | "textarea" | "number" | "date" | "gender" | "email";
  icon?: React.ReactNode;
};

const EditableField: React.FC<EditableFieldProps> = ({
  label,
  value,
  onSave,
  type,
  canEdit = true,
  icon,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedValue, setEditedValue] = useState<typeof value>(value);

  const handleSave = () => {
    onSave(editedValue);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditedValue(value);
    setIsEditing(false);
  };

  const renderEditField = () => {
    switch (type) {
      case "textarea":
        return (
          <Textarea
            value={(editedValue as string) || ""}
            onChange={(e) => setEditedValue(e.target.value)}
            className="mt-1"
          />
        );
      case "gender":
        return (
          <Select
            value={(editedValue as string) || ""}
            onValueChange={(value) => setEditedValue(value)}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select Gender" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Male">Male</SelectItem>
              <SelectItem value="Female">Female</SelectItem>
              <SelectItem value="Other">Other</SelectItem>
            </SelectContent>
          </Select>
        );
      default:
        return (
          <Input
            type={type}
            value={(editedValue as string) || ""}
            onChange={(e) =>
              setEditedValue(
                type === "number" ? parseFloat(e.target.value) : e.target.value
              )
            }
            className="mt-1"
          />
        );
    }
  };

  return (
    <div className="flex items-center space-x-4 py-3">
      <div className="flex-shrink-0 text-gray-400">{icon}</div>
      <div className="flex-grow">
        <span className="text-sm font-medium text-gray-500">{label}</span>
        <div className="mt-1">
          {!isEditing ? (
            <span className="text-base font-medium">
              {type === "date" && value
                ? format(value as Date, "PPP")
                : value?.toString() || "Not set"}
            </span>
          ) : (
            renderEditField()
          )}
        </div>
      </div>
      {canEdit && (
        <div className="flex items-center space-x-2">
          {!isEditing ? (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setIsEditing(true)}
            >
              <Pencil className="h-4 w-4" />
              <span className="sr-only">Edit {label}</span>
            </Button>
          ) : (
            <>
              <Button size="sm" variant="ghost" onClick={handleSave}>
                <Check className="h-4 w-4" />
                <span className="sr-only">Save {label}</span>
              </Button>
              <Button size="sm" variant="ghost" onClick={handleCancel}>
                <X className="h-4 w-4" />
                <span className="sr-only">Cancel editing {label}</span>
              </Button>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default function ProfileDetails({
  initialUserData,
  userId,
}: {
  userId: string;
  initialUserData: UserData;
}) {
  const [userData, setUserData] = useState<UserData>(initialUserData);
  const handleSave = (
    field: keyof UserData,
    value: string | number | Date | null
  ) => {
    setUserData((prevData) => ({ ...prevData, [field]: value }));
    updateProfileInfo({ [field]: value });
  };
  console.log(userData);
  return (
    <Card className="w-full max-w-3xl mx-auto">
      <CardHeader className="pb-4 ">
        {userData.verificationStatus === "REJECTED" && (
          <div className="flex justify-center">
            <Badge variant={"destructive"}>
              Your previous verification request was Rejected. Please try again
            </Badge>
          </div>
        )}

        <div className="flex justify-between flex-wrap">
          <CardTitle className="text-2xl font-bold ">User Profile</CardTitle>
          {userData.isVerified ? (
            <>
              <Badge>
                <VerifiedIcon className="mr-2" /> Verified
              </Badge>
            </>
          ) : (
            <Link href={"/profile/verify"}>
              <Button className="w-fit">Verify Your Profile</Button>
            </Link>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-1">
          <EditableField
            label="Name"
            value={userData.name}
            onSave={(value) => handleSave("name", value as string)}
            type="text"
            icon={<User className="h-5 w-5" />}
          />
          <EditableField
            label="Email"
            canEdit={false}
            value={userData.email}
            onSave={(value) => handleSave("email", value as string)}
            type="email"
            icon={<Mail className="h-5 w-5" />}
          />
          <EditableField
            label="Bio"
            value={userData.bio}
            onSave={(value) => handleSave("bio", value as string)}
            type="textarea"
            icon={<UserCircle2 className="h-5 w-5" />}
          />
          <EditableField
            label="Birth Date"
            canEdit={false}
            value={userData.birthdate?.toDateString() || ""}
            onSave={(value) => handleSave("birthdate", value as string)}
            type="text"
            icon={<Calendar className="h-5 w-5" />}
          />
          <EditableField
            label="Gender"
            value={userData.gender}
            onSave={(value) => handleSave("gender", value as string)}
            type="gender"
            icon={<UserCircle2 className="h-5 w-5" />}
          />
        </div>
        <Separator />
        <ChangePassword userId={userId} />
      </CardContent>
    </Card>
  );
}
