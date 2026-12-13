import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  markOrUpdateAttendance,
  bulkSaveClassAttendance,
  saveAttendanceBatchAsync,
  makeAttendanceKey,
} from "../features/attendance/attendanceSlice";
import {
  setSelectedDate,
  setSelectedSubject,
} from "../features/filters/filtersSlice";
import {
  selectFilteredStudents,
  selectSubjects,
  selectFilters,
} from "../features/attendance/attendanceSelectors";
import { CheckCircle2, Save } from "lucide-react";

const STATUS_OPTIONS = [
  { code: "P", label: "Present" },
  { code: "A", label: "Absent" },
  { code: "PL", label: "Internship Placed" },
  { code: "E", label: "Official Engagement" },
];

export default function AttendanceMarker() {
  const dispatch = useDispatch();
  const students = useSelector(selectFilteredStudents);
  const subjects = useSelector(selectSubjects);
  const filters = useSelector(selectFilters);
  const recordsByKey = useSelector((state) => state.attendance.recordsByKey);
  const saveStatus = useSelector((state) => state.attendance.status);

  const [draftMap, setDraftMap] = useState({});
  const [feedbackMsg, setFeedbackMsg] = useState("");

  useEffect(() => {
    const nextDraft = {};
    students.forEach((student) => {
      const key = makeAttendanceKey(
        student.id,
        filters.selectedSubjectId,
        filters.selectedDate
      );
      const existing = recordsByKey[key];
      nextDraft[student.id] = existing
        ? {
            status: existing.status,
            isLate: Boolean(existing.isLate),
            remarks: existing.remarks || "",
            alreadyMarked: true,
          }
        : {
            status: "P",
            isLate: false,
            remarks: "",
            alreadyMarked: false,
          };
    });
    setDraftMap(nextDraft);
  }, [students, filters.selectedSubjectId, filters.selectedDate, recordsByKey]);

  const handleRowChange = (studentId, field, value) => {
    setDraftMap((prev) => ({
      ...prev,
      [studentId]: {
        ...(prev[studentId] || { status: "P", isLate: false, remarks: "" }),
        [field]: value,
      },
    }));
  };

  const handleQuickMarkSingle = (studentId, status) => {
    const current = draftMap[studentId] || {
      status: "P",
      isLate: false,
      remarks: "",
    };
    dispatch(
      markOrUpdateAttendance({
        studentId,
        subjectId: filters.selectedSubjectId,
        date: filters.selectedDate,
        status,
        isLate: current.isLate,
        remarks: current.remarks,
      })
    );
    setFeedbackMsg(
      `Updated ${studentId} (${status}) for ${filters.selectedDate} without duplicate entry.`
    );
  };

  const handleMarkAll = (status) => {
    const updated = {};
    students.forEach((s) => {
      updated[s.id] = {
        ...(draftMap[s.id] || { isLate: false, remarks: "" }),
        status,
      };
    });
    setDraftMap(updated);
  };

  const handleSaveBatch = async () => {
    const entries = students.map((s) => {
      const row = draftMap[s.id] || { status: "P", isLate: false, remarks: "" };
      return {
        studentId: s.id,
        status: row.status,
        isLate: row.isLate,
        remarks: row.remarks,
      };
    });

    dispatch(
      bulkSaveClassAttendance({
        subjectId: filters.selectedSubjectId,
        date: filters.selectedDate,
        entries,
      })
    );

    const fullBatch = entries.map((e) => ({
      ...e,
      subjectId: filters.selectedSubjectId,
      date: filters.selectedDate,
    }));

    await dispatch(saveAttendanceBatchAsync(fullBatch));
    setFeedbackMsg(
      `Saved attendance for ${entries.length} students on ${filters.selectedDate}.`
    );
  };

  return (
    <div className="card">
      <div className="section-header">
        <h2>Attendance Marking</h2>
        <div className="quick-actions">
          <button
            type="button"
            className="btn-secondary"
            onClick={() => handleMarkAll("P")}
          >
            Mark All Present
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => handleMarkAll("A")}
          >
            Mark All Absent
          </button>
          <button
            type="button"
            className="btn-primary"
            onClick={handleSaveBatch}
            disabled={saveStatus === "loading" || students.length === 0}
          >
            <Save size={16} />
            {saveStatus === "loading" ? "Saving..." : "Save Class Attendance"}
          </button>
        </div>
      </div>

      <div className="session-controls">
        <label>
          Date:
          <input
            type="date"
            value={filters.selectedDate}
            onChange={(e) => dispatch(setSelectedDate(e.target.value))}
          />
        </label>

        <label>
          Subject:
          <select
            value={filters.selectedSubjectId}
            onChange={(e) => dispatch(setSelectedSubject(e.target.value))}
          >
            {subjects.map((sub) => (
              <option key={sub.id} value={sub.id}>
                {sub.code} - {sub.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      {feedbackMsg && (
        <div className="info-banner">
          <CheckCircle2 size={16} />
          <span>{feedbackMsg}</span>
        </div>
      )}

      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Student ID</th>
              <th>Name</th>
              <th>Class</th>
              <th>Status</th>
              <th>Late</th>
              <th>Remarks</th>
              <th>Entry State</th>
            </tr>
          </thead>
          <tbody>
            {students.length === 0 ? (
              <tr>
                <td colSpan="7" className="empty-cell">
                  No students available for marking.
                </td>
              </tr>
            ) : (
              students.map((student) => {
                const row = draftMap[student.id] || {
                  status: "P",
                  isLate: false,
                  remarks: "",
                  alreadyMarked: false,
                };
                return (
                  <tr key={student.id}>
                    <td><strong>{student.id}</strong></td>
                    <td>{student.name}</td>
                    <td>
                      {student.department} Sem {student.semester} ({student.section})
                    </td>
                    <td>
                      <select
                        value={row.status}
                        onChange={(e) => {
                          handleRowChange(student.id, "status", e.target.value);
                          handleQuickMarkSingle(student.id, e.target.value);
                        }}
                      >
                        {STATUS_OPTIONS.map((opt) => (
                          <option key={opt.code} value={opt.code}>
                            {opt.code} — {opt.label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <input
                        type="checkbox"
                        checked={row.isLate}
                        onChange={(e) =>
                          handleRowChange(student.id, "isLate", e.target.checked)
                        }
                      />
                    </td>
                    <td>
                      <input
                        type="text"
                        placeholder="Optional note"
                        value={row.remarks}
                        onChange={(e) =>
                          handleRowChange(student.id, "remarks", e.target.value)
                        }
                      />
                    </td>
                    <td>
                      <span
                        className={`pill ${
                          row.alreadyMarked ? "pill-saved" : "pill-pending"
                        }`}
                      >
                        {row.alreadyMarked ? "Recorded (No Dupes)" : "Draft"}
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}