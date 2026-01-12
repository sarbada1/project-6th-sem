interface ToastData {
  isOpen: boolean;
  message: string;
  isError: boolean;
}
type User = {
  name: string;
  email: string;
  picture: string | null;
  role: string;
  id: string;
  isVerified: boolean;
} | null;

type LocationData = {
  label: string;
  x: number;
  y: number;
};

type UserById = {
  id: string;
  name: string;
  email: string;
  picture: string | null;
  birthdate: Date | null;
  isVerified: boolean;
} | null;
