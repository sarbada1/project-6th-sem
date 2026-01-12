"use client";
import { updateRequestStatus } from "@/actions/actions";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";

function UpdateStatus({
  requestId,
  status,
}: {
  requestId: string;
  status: RequestStatus;
}) {
  const { toast } = useToast();
  const changeStatus = async (status: RequestStatus) => {
    try {
      await updateRequestStatus(requestId, status);
      toast({
        title: "Success",
        description: "Request status updated successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update request status. Please try again.",
        variant: "destructive",
      });
    }
  };
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant={
            status === "PENDING"
              ? "secondary"
              : status === "ACCEPTED"
              ? "default"
              : "destructive"
          }
        >
          {status}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56">
        <DropdownMenuLabel>Change Request Status</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuRadioGroup
          value={status}
          onValueChange={(val) => changeStatus(val as RequestStatus)}
        >
          <DropdownMenuRadioItem value="PENDING">PENDING</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="ACCEPTED">
            ACCEPTED
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="DECLINED">
            DECLINED
          </DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default UpdateStatus;
