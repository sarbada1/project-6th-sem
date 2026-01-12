type Directions = "north" | "south" | "east" | "west";

interface Neighbors {
  [key: string]: {
    even: string;
    odd: string;
  };
}

interface Borders {
  [key: string]: {
    even: string;
    odd: string;
  };
}
interface NeighborResults {
  north: string | null;
  south: string | null;
  east: string | null;
  west: string | null;
  northEast: string | null;
  northWest: string | null;
  southEast: string | null;
  southWest: string | null;
}

type UploadResponse = {
  name: string;
  size: number;
  key: string;
  url: string;
  appUrl: string | null;
  type: string;
  fileHash: string;
  serverData: {
    uploadedBy: string;
  };
};
type UserData = {
  name: string;
  email: string;
  bio: string;
  gender: string;
  birthdate: Date | null;
  locationLat: number | null;
  locationLong: number | null;
  picture: string;
  role: string;
  isVerified: Boolean;
  verificationStatus: "PENDING" | "APPROVED" | "REJECTED";
};

interface FileUploadResult {
  url: string;
  key: string;
}

interface UploadedFile {
  path: string;
}

interface MediaCreateParams {
  name: string;
  size: number;
  key: string;
  url: string;
  type: string;
  userId: string;
  purpose: Purpose;
  status: "ACTIVE" | "ARCHIVED";
  fileHash: string;
}
type Purpose =
  | "VERIFICATION_ID"
  | "VERIFICATION_SELFIE"
  | "PROFILE_PICTURE"
  | "TRIP_PHOTO"
  | "MESSAGE_ATTACHMENT"
  | "OTHER";

type VerificationRequest = {
  id: string;
  name: string;
  email: string;
  verificationSubmittedAt: Date | null;
  verificationIdUrl: string | null;
  verificationSelfieUrl: string | null;
  isVerified: boolean;
  verificationStatus: "PENDING" | "APPROVED" | "REJECTED";
};
