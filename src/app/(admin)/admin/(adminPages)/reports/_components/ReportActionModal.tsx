import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

type ReportActionModalProps = {
  report: {
    id: string;
    reported: {
      name: string;
    };
    reason: string | null;
    description: string | null;
  };
  onClose: () => void;
  onAction: (action: "delete" | "reject") => void;
};

export function ReportActionModal({
  report,
  onClose,
  onAction,
}: ReportActionModalProps) {
  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Report Action</DialogTitle>
          <DialogDescription>
            Choose an action for the report against {report.reported.name}
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
          <p>
            <strong>Reason:</strong> {report.reason}
          </p>
          <p>
            <strong>Description:</strong> {report.description}
          </p>
        </div>
        <DialogFooter className="sm:justify-start">
          <Button variant="destructive" onClick={() => onAction("delete")}>
            Delete Report
          </Button>
          <Button variant="secondary" onClick={() => onAction("reject")}>
            Reject User Verification
          </Button>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
