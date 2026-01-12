import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import Image from "next/image";

type DocumentModalProps = {
  user: VerificationRequest;
  onClose: () => void;
  onVerify: (isVerified: boolean) => void;
};

export function DocumentModal({ user, onClose, onVerify }: DocumentModalProps) {
  console.log(user);
  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{user.name}'s Documents</DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <Image
              src={user.verificationIdUrl || ""}
              alt="ID Document"
              width={200}
              height={200}
              className="rounded-md"
            />
            <Image
              src={user.verificationSelfieUrl || ""}
              alt="User picture"
              width={200}
              height={200}
              className="rounded-md"
            />
          </div>
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={() => onVerify(false)}>
              Reject
            </Button>
            <Button onClick={() => onVerify(true)}>Verify</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
