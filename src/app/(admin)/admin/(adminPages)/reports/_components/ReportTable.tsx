"use client";

import { useState, useMemo } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ArrowUpDown, Search } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { handleReportedUser } from "@/actions/report";
import { ReportActionModal } from "./ReportActionModal";

export default function ReportTable({ reports }: { reports: UserReports }) {
  const [search, setSearch] = useState("");
  const [sortColumn, setSortColumn] =
    useState<keyof UserReports[0]>("createdAt");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");
  const [reasonFilter, setReasonFilter] = useState<string | "all">("all");
  const [selectedReport, setSelectedReport] = useState<UserReports[0] | null>(
    null
  );
  const { toast } = useToast();

  const filteredAndSortedReports = useMemo(() => {
    return reports
      .filter(
        (report) =>
          (report.reported.name.toLowerCase().includes(search.toLowerCase()) ||
            report.reporter.name
              .toLowerCase()
              .includes(search.toLowerCase())) &&
          (reasonFilter === "all" || report.reason === reasonFilter)
      )
      .sort((a, b) => {
        const aValue = a[sortColumn];
        const bValue = b[sortColumn];

        if (aValue == null && bValue == null) return 0;
        if (aValue == null) return sortDirection === "asc" ? -1 : 1;
        if (bValue == null) return sortDirection === "asc" ? 1 : -1;

        if (typeof aValue === "string" && typeof bValue === "string") {
          return sortDirection === "asc"
            ? aValue.localeCompare(bValue)
            : bValue.localeCompare(aValue);
        }

        if (aValue instanceof Date && bValue instanceof Date) {
          return sortDirection === "asc"
            ? aValue.getTime() - bValue.getTime()
            : bValue.getTime() - aValue.getTime();
        }

        if (typeof aValue === "number" && typeof bValue === "number") {
          return sortDirection === "asc" ? aValue - bValue : bValue - aValue;
        }

        return 0;
      });
  }, [reports, search, sortColumn, sortDirection, reasonFilter]);

  const handleSort = (column: keyof UserReports[0]) => {
    if (column === sortColumn) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortColumn(column);
      setSortDirection("asc");
    }
  };

  const handleReportAction = async (action: "delete" | "reject") => {
    if (!selectedReport) return;

    try {
      const result = await handleReportedUser({
        id: selectedReport.id,
        action,
        reportId: action === "delete" ? selectedReport.id : undefined,
        reportedUserId:
          action === "reject" ? selectedReport.reportedUserId : undefined,
      });
      toast({
        title: result.message,
      });
      console.log(result.message);
      setSelectedReport(null);
    } catch (error) {
      toast({
        title: "Failed to handle report",
        variant: "destructive",
      });
      console.error("Error handling report action:", error);
    }
  };

  return (
    <div className="container mx-auto ">
      <div className="flex justify-between mb-4">
        <div className="flex items-center space-x-2">
          <Input
            placeholder="Search by name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-sm"
          />
          <Search className="w-4 h-4 text-gray-500" />
        </div>
        <Select value={reasonFilter} onValueChange={setReasonFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filter by reason" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Reasons</SelectItem>
            <SelectItem value="Inappropriate content">
              Inappropriate content
            </SelectItem>
            <SelectItem value="Spam">Spam</SelectItem>
            {/* Add more reasons as needed */}
          </SelectContent>
        </Select>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>
              <Button variant="ghost" onClick={() => handleSort("createdAt")}>
                Date
                <ArrowUpDown className="ml-2 h-4 w-4" />
              </Button>
            </TableHead>
            <TableHead>Reported User</TableHead>
            <TableHead>Reporter</TableHead>
            <TableHead>
              <Button variant="ghost" onClick={() => handleSort("reason")}>
                Reason
                <ArrowUpDown className="ml-2 h-4 w-4" />
              </Button>
            </TableHead>
            <TableHead>Description</TableHead>
            <TableHead>Action Taken</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filteredAndSortedReports.map((report) => (
            <TableRow
              key={report.id}
              className="cursor-pointer hover:bg-gray-100"
              onClick={() => setSelectedReport(report)}
            >
              <TableCell>{report.createdAt.toLocaleDateString()}</TableCell>
              <TableCell>{report.reported.name}</TableCell>
              <TableCell>{report.reporter.name}</TableCell>
              <TableCell>{report.reason}</TableCell>
              <TableCell>{report.description}</TableCell>
              <TableCell>{report.actionTaken}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {filteredAndSortedReports.length === 0 && (
        <p className="text-center mt-4">No reports found</p>
      )}
      {selectedReport && (
        <ReportActionModal
          report={selectedReport}
          onClose={() => setSelectedReport(null)}
          onAction={handleReportAction}
        />
      )}
    </div>
  );
}
