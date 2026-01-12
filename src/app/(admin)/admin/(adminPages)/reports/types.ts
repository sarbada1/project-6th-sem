type UserReports = {
  reported: {
    id: string;
    name: string;
  };
  reporter: {
    id: string;
    name: string;
  };
  id: string;
  createdAt: Date;
  reportedUserId: string;
  reason: string | null;
  description: string | null;
  reporterId: string;
  actionTaken: string | null;
}[];
