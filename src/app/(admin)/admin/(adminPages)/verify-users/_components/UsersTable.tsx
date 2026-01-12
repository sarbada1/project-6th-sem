"use client";
import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { DocumentModal } from "./DocsModal";
import { updateVerificationStatus } from "@/actions/verificationActions";
import { useToast } from "@/hooks/use-toast";

export function UsersTable({ requests }: { requests: VerificationRequest[] }) {
  const { toast } = useToast();
  const [selectedUser, setSelectedUser] = useState<VerificationRequest | null>(
    null
  );

  const handleVerify = async (userId: string, isVerified: boolean) => {
    try {
      const res = await updateVerificationStatus(userId, isVerified);
      setSelectedUser(null);
      toast({
        title: "Verification status updated",
        description:
          "User verification status has been updated to " + res.message,
      });
      if (!res.success) {
        toast({
          title: "Verification failed",
          description: res.message,
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Verification failed",
        description: "An error occurred while updating verification status",
        variant: "destructive",
      });
    }
  };

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {requests.map((user) => (
            <TableRow key={user.id}>
              <TableCell>{user.name}</TableCell>
              <TableCell>{user.email}</TableCell>
              <TableCell>{user.verificationStatus}</TableCell>
              <TableCell>
                {user.verificationStatus === "PENDING" ? (
                  <Button
                    onClick={() => setSelectedUser(user)}
                    disabled={user.isVerified}
                  >
                    View Documents
                  </Button>
                ) : (
                  <>Already Processed user</>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {requests.length === 0 && (
        <div className="text-center mt-4">No data found</div>
      )}
      {selectedUser && (
        <DocumentModal
          user={selectedUser}
          onClose={() => setSelectedUser(null)}
          onVerify={(isVerified) => handleVerify(selectedUser.id, isVerified)}
        />
      )}
    </>
  );
}
