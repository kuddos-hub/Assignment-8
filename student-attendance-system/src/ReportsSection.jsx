import React from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  selectFilteredReportRecords,
  selectStudents,
  selectSubjects,
  selectFilters,
} from "../features/attendance/attendanceSelectors";
import { setReportFilters } from "../features/filters/filtersSlice";
import { Download } from "lucide-react";

const STATUS_LABELS = {
  P: "Present",
  A: "Absent",
  PL: "Internship Placed",
  E: "Official Engagement",
};

export default function ReportsSection() {
  const dispatch = useDispatch();
  const rows = useSelector(selectFilteredReportRecords);
  const students = useSelector(selectStudents);
  const subjects = useSelector(selectSubjects);
  const filters = useSelector(selectFilters);

  const handleExportCSV = () => {
    const headers = [
      "Date",
      "Student ID",
      "Student Name",
      "Department",
      "Semester",
      "Section",
      "Subject Code",
      "Subject Name",
      "Status Code",
      "Status",
      "Late",
      "Remarks",
    ];

    const escapeCSV = (val) => {
      const str = String(val ?? "");
      if (str.includes(",") || str.includes('"') || str.includes("\n")) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    const csvLines = [
      headers.map(escapeCSV).join(","),
      ...rows.map((r) =>
        [
          r.date,
          r.studentId,
          r.studentName,
          r.department,
          r.semester,
          r.section,
          r.subjectId,
          r.subjectName,
          r.status,
          STATUS_LABELS[r.status] || r.status,
          r.isLate ? "Yes" : "No",
          r.remarks || "",
        ]
          .map(escapeCSV)
          .join(",")
      ),
    ];

    const blob = new Blob([csvLines.join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute(
      "download",
      `attendance_report_${new Date().toISOString().split("T")[0]}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="card">
      <div className="section-header">
        <h2>Attendance Reports & CSV Export</h2>
        <button
          type="button"
          className="btn-primary"
          onClick={handleExportCSV}
          disabled={rows.length === 0}
        >
          <Download size={16} />
          Export CSV ({rows.length})
        </button>
      </div>

      <div className="report-filters">
        <select
          value={filters.reportStudentId}
          onChange={(e) =>
            dispatch(setReportFilters({ reportStudentId: e.target.value }))
          }
        >
          <option value="ALL">All Students</option>
          {students.map((s) => (
            <option key={s.id} value={s.id}>
              {s.id} - {s.name}
            </option>
          ))}
        </select>

        <select
          value={filters.reportSubjectId}
          onChange={(e) =>
            dispatch(setReportFilters({ reportSubjectId: e.target.value }))
          }
        >
          <option value="ALL">All Subjects</option>
          {subjects.map((sub) => (
            <option key={sub.id} value={sub.id}>
              {sub.code} - {sub.name}
            </option>
          ))}
        </select>

        <label>
          From:
          <input
            type="date"
            value={filters.reportStartDate}
            onChange={(e) =>
              dispatch(setReportFilters({ reportStartDate: e.target.value }))
            }
          />
        </label>

        <label>
          To:
          <input
            type="date"
            value={filters.reportEndDate}
            onChange={(e) =>
              dispatch(setReportFilters({ reportEndDate: e.target.value }))
            }
          />
        </label>
      </div>

      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Student</th>
              <th>Class</th>
              <th>Subject</th>
              <th>Status</th>
              <th>Late</th>
              <th>Remarks</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan="7" className="empty-cell">
                  No attendance records match the selected filters.
                </td>
              </tr>
            ) : (
              rows.map((r) => (
                <tr key={r.key}>
                  <td>{r.date}</td>
                  <td>
                    <strong>{r.studentName}</strong> ({r.studentId})
                  </td>
                  <td>
                    {r.department} Sem {r.semester} ({r.section})
                  </td>
                  <td>{r.subjectName}</td>
                  <td>
                    <span className="pill pill-saved">
                      {r.status} — {STATUS_LABELS[r.status] || r.status}
                    </span>
                  </td>
                  <td>{r.isLate ? "Yes" : "No"}</td>
                  <td>{r.remarks || "-"}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}