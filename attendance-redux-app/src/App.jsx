import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Users,
  ClipboardCheck,
  BarChart3,
  UserPlus,
  Pencil,
  Trash2,
  Download,
  RefreshCw,
  X,
} from "lucide-react";
import {
  loadInitialAttendanceData,
  addStudent,
  updateStudent,
  deleteStudent,
  markAttendanceRecord,
  bulkMarkClassAttendance,
  updateAttendanceStatus,
  deleteAttendanceRecord,
  clearAttendanceFeedback,
  setStudentSearch,
  setDepartmentFilter,
  setSemesterFilter,
  setSectionFilter,
  setClassContext,
  setThresholdPercent,
  setReportFilters,
  resetStudentFilters,
  selectAllStudents,
  selectAllSubjects,
  selectAttendanceRecords,
  selectFilters,
  selectFilteredStudents,
  selectClassRoster,
  selectStudentAttendanceStats,
  selectOverallSummary,
  selectFilteredReportRecords,
} from "./store";

const STATUS_OPTIONS = [
  { code: "P", label: "Present (P)" },
  { code: "A", label: "Absent (A)" },
  { code: "PL", label: "Internship Placed (PL)" },
  { code: "E", label: "Official Engagement (E)" },
];

function StatusBadge({ code }) {
  const cls =
    code === "P"
      ? "badge badge-p"
      : code === "A"
      ? "badge badge-a"
      : code === "PL"
      ? "badge badge-pl"
      : "badge badge-e";
  return <span className={cls}>{code}</span>;
}

export default function App() {
  const dispatch = useDispatch();

  const attendanceState = useSelector((state) => state.attendance);
  const allStudents = useSelector(selectAllStudents);
  const subjects = useSelector(selectAllSubjects);
  const records = useSelector(selectAttendanceRecords);
  const filters = useSelector(selectFilters);

  const filteredStudents = useSelector(selectFilteredStudents);
  const roster = useSelector(selectClassRoster);
  const studentStats = useSelector(selectStudentAttendanceStats);
  const summary = useSelector(selectOverallSummary);
  const reportRecords = useSelector(selectFilteredReportRecords);

  const [activeTab, setActiveTab] = useState("attendance"); // 'students' | 'attendance' | 'reports'

  // Student form state (Add / Edit)
  const [editingId, setEditingId] = useState(null);
  const [stuForm, setStuForm] = useState({
    id: "",
    name: "",
    department: "BCA",
    semester: "5",
    section: "A",
    email: "",
  });

  // Single student quick attendance form
  const [singleStudentId, setSingleStudentId] = useState("");
  const [singleStatus, setSingleStatus] = useState("P");

  // Bulk roster status map: { [studentId]: 'P' | 'A' | 'PL' | 'E' }
  const [bulkStatuses, setBulkStatuses] = useState({});

  useEffect(() => {
    if (attendanceState.status === "idle") {
      dispatch(loadInitialAttendanceData());
    }
  }, [dispatch, attendanceState.status]);

  useEffect(() => {
    if (roster.length > 0) {
      if (!singleStudentId || !roster.some((s) => s.id === singleStudentId)) {
        setSingleStudentId(roster[0].id);
      }
      setBulkStatuses((prev) => {
        const next = {};
        roster.forEach((stu) => {
          const existing = records.find(
            (r) =>
              r.studentId === stu.id &&
              r.subjectId === filters.classSubjectId &&
              r.date === filters.classDate
          );
          next[stu.id] = existing ? existing.status : prev[stu.id] || "P";
        });
        return next;
      });
    }
  }, [roster, records, filters.classSubjectId, filters.classDate, singleStudentId]);

  const handleStudentSubmit = (e) => {
    e.preventDefault();
    if (!stuForm.name.trim() || !stuForm.email.trim()) return;

    if (editingId) {
      dispatch(
        updateStudent({
          id: editingId,
          changes: {
            name: stuForm.name.trim(),
            department: stuForm.department.trim(),
            semester: String(stuForm.semester).trim(),
            section: String(stuForm.section).trim().toUpperCase(),
            email: stuForm.email.trim(),
          },
        })
      );
      setEditingId(null);
    } else {
      dispatch(addStudent(stuForm));
    }

    setStuForm({
      id: "",
      name: "",
      department: "BCA",
      semester: "5",
      section: "A",
      email: "",
    });
  };

  const startEditStudent = (stu) => {
    setEditingId(stu.id);
    setStuForm({
      id: stu.id,
      name: stu.name,
      department: stu.department,
      semester: stu.semester,
      section: stu.section,
      email: stu.email,
    });
  };

  const handleSingleMark = (e) => {
    e.preventDefault();
    if (!singleStudentId) return;
    dispatch(
      markAttendanceRecord({
        studentId: singleStudentId,
        subjectId: filters.classSubjectId,
        date: filters.classDate,
        semester: filters.classSemester,
        section: filters.classSection,
        status: singleStatus,
      })
    );
  };

  const handleBulkSave = () => {
    const entries = roster.map((stu) => ({
      studentId: stu.id,
      status: bulkStatuses[stu.id] || "P",
    }));

    dispatch(
      bulkMarkClassAttendance({
        entries,
        subjectId: filters.classSubjectId,
        date: filters.classDate,
        semester: filters.classSemester,
        section: filters.classSection,
      })
    );
  };

  const handleExportCsv = () => {
    const headers = [
      "Record ID",
      "Date",
      "Period",
      "Student ID",
      "Student Name",
      "Department",
      "Semester",
      "Section",
      "Subject Code",
      "Subject Name",
      "Status",
    ];

    const rows = reportRecords.map((r) => [
      r.id,
      r.date,
      r.periodKey,
      r.studentId,
      r.studentName,
      r.department,
      r.semester,
      r.section,
      r.subjectCode,
      r.subjectName,
      r.status,
    ]);

    const csvContent = [headers, ...rows]
      .map((row) =>
        row.map((val) => `"${String(val ?? "").replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `attendance-report-${filters.reportPeriod}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="app-container">
      <header className="topbar">
        <div>
          <h1>Student Attendance Management System</h1>
          <p>
            Redux Toolkit • Slices • Memoized Selectors • Async Thunk • Persistence • CSV Export
          </p>
        </div>

        <button
          className="btn"
          onClick={() => dispatch(loadInitialAttendanceData())}
        >
          <RefreshCw size={14} />
          {attendanceState.status === "loading" ? "Syncing..." : "Sync Data"}
        </button>
      </header>

      <nav className="nav-tabs">
        <button
          className={`btn ${activeTab === "attendance" ? "btn-active" : ""}`}
          onClick={() => setActiveTab("attendance")}
        >
          <ClipboardCheck size={15} /> Mark & Manage Attendance ({records.length})
        </button>
        <button
          className={`btn ${activeTab === "students" ? "btn-active" : ""}`}
          onClick={() => setActiveTab("students")}
        >
          <Users size={15} /> Students ({allStudents.length})
        </button>
        <button
          className={`btn ${activeTab === "reports" ? "btn-active" : ""}`}
          onClick={() => setActiveTab("reports")}
        >
          <BarChart3 size={15} /> Reports & Charts
        </button>
      </nav>

      {attendanceState.feedback && (
        <div
          className={`alert ${
            attendanceState.feedback.type === "error" ? "alert-error" : "alert-success"
          }`}
        >
          <span>{attendanceState.feedback.message}</span>
          <button
            className="btn"
            onClick={() => dispatch(clearAttendanceFeedback())}
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* TAB 1: ATTENDANCE MARKING & UPDATES */}
      {activeTab === "attendance" && (
        <>
          <section className="panel">
            <h2>Select Class Context</h2>
            <div className="grid-4">
              <div className="field">
                <label>Date</label>
                <input
                  type="date"
                  className="input"
                  value={filters.classDate}
                  onChange={(e) =>
                    dispatch(setClassContext({ classDate: e.target.value }))
                  }
                />
              </div>

              <div className="field">
                <label>Subject</label>
                <select
                  className="select"
                  value={filters.classSubjectId}
                  onChange={(e) =>
                    dispatch(setClassContext({ classSubjectId: e.target.value }))
                  }
                >
                  {subjects.map((sub) => (
                    <option key={sub.id} value={sub.id}>
                      {sub.code} - {sub.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label>Semester</label>
                <select
                  className="select"
                  value={filters.classSemester}
                  onChange={(e) =>
                    dispatch(setClassContext({ classSemester: e.target.value }))
                  }
                >
                  <option value="1">Semester 1</option>
                  <option value="3">Semester 3</option>
                  <option value="5">Semester 5</option>
                  <option value="7">Semester 7</option>
                </select>
              </div>

              <div className="field">
                <label>Section</label>
                <select
                  className="select"
                  value={filters.classSection}
                  onChange={(e) =>
                    dispatch(setClassContext({ classSection: e.target.value }))
                  }
                >
                  <option value="A">Section A</option>
                  <option value="B">Section B</option>
                  <option value="C">Section C</option>
                </select>
              </div>
            </div>
          </section>

          <section className="panel">
            <h2>Quick Single-Student Entry (Prevents Duplicate Student + Subject + Date)</h2>
            <form onSubmit={handleSingleMark} className="grid-3">
              <div className="field">
                <label>Student in Selected Class</label>
                <select
                  className="select"
                  value={singleStudentId}
                  onChange={(e) => setSingleStudentId(e.target.value)}
                >
                  {roster.length === 0 ? (
                    <option value="">No students in class</option>
                  ) : (
                    roster.map((stu) => (
                      <option key={stu.id} value={stu.id}>
                        {stu.id} — {stu.name}
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div className="field">
                <label>Attendance Status</label>
                <select
                  className="select"
                  value={singleStatus}
                  onChange={(e) => setSingleStatus(e.target.value)}
                >
                  {STATUS_OPTIONS.map((opt) => (
                    <option key={opt.code} value={opt.code}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field" style={{ display: "flex", alignItems: "flex-end" }}>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={!singleStudentId}
                >
                  Save Student Attendance
                </button>
              </div>
            </form>
          </section>

          <section className="panel">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "10px",
                marginBottom: "12px",
              }}
            >
              <h2>
                Registered Students Roster — Sem {filters.classSemester}, Sec{" "}
                {filters.classSection} ({roster.length})
              </h2>
              <button
                className="btn btn-success"
                onClick={handleBulkSave}
                disabled={roster.length === 0}
              >
                Save All Class Attendance
              </button>
            </div>

            {roster.length === 0 ? (
              <p style={{ color: "#6b7280" }}>
                No students registered for Semester {filters.classSemester}, Section{" "}
                {filters.classSection}. Add students in the Students tab or switch
                semester/section above.
              </p>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Student ID</th>
                      <th>Name</th>
                      <th>Department</th>
                      <th>Status for {filters.classDate}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {roster.map((stu) => (
                      <tr key={stu.id}>
                        <td>{stu.id}</td>
                        <td>{stu.name}</td>
                        <td>{stu.department}</td>
                        <td>
                          <select
                            className="select"
                            style={{ maxWidth: "220px" }}
                            value={bulkStatuses[stu.id] || "P"}
                            onChange={(e) =>
                              setBulkStatuses((prev) => ({
                                ...prev,
                                [stu.id]: e.target.value,
                              }))
                            }
                          >
                            {STATUS_OPTIONS.map((opt) => (
                              <option key={opt.code} value={opt.code}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="panel">
            <h2>Saved Attendance Records (Update or Delete)</h2>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Student</th>
                    <th>Subject</th>
                    <th>Sem / Sec</th>
                    <th>Status</th>
                    <th>Update Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {records.slice(0, 25).map((rec) => (
                    <tr key={rec.id}>
                      <td>{rec.date}</td>
                      <td>{rec.studentId}</td>
                      <td>{rec.subjectId}</td>
                      <td>
                        {rec.semester} / {rec.section}
                      </td>
                      <td>
                        <StatusBadge code={rec.status} />
                      </td>
                      <td>
                        <select
                          className="select"
                          style={{ maxWidth: "150px" }}
                          value={rec.status}
                          onChange={(e) =>
                            dispatch(
                              updateAttendanceStatus({
                                recordId: rec.id,
                                status: e.target.value,
                              })
                            )
                          }
                        >
                          {STATUS_OPTIONS.map((opt) => (
                            <option key={opt.code} value={opt.code}>
                              {opt.code}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <button
                          className="btn btn-danger"
                          onClick={() => dispatch(deleteAttendanceRecord(rec.id))}
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}

      {/* TAB 2: STUDENT MANAGEMENT */}
      {activeTab === "students" && (
        <>
          <section className="panel">
            <h2>{editingId ? `Edit Student (${editingId})` : "Add New Student"}</h2>
            <form onSubmit={handleStudentSubmit} className="grid-3">
              <div className="field">
                <label>Student ID</label>
                <input
                  type="text"
                  className="input"
                  placeholder="e.g. STU-106"
                  value={stuForm.id}
                  disabled={Boolean(editingId)}
                  onChange={(e) => setStuForm({ ...stuForm, id: e.target.value })}
                />
              </div>

              <div className="field">
                <label>Full Name *</label>
                <input
                  type="text"
                  className="input"
                  placeholder="Student name"
                  required
                  value={stuForm.name}
                  onChange={(e) => setStuForm({ ...stuForm, name: e.target.value })}
                />
              </div>

              <div className="field">
                <label>Email *</label>
                <input
                  type="email"
                  className="input"
                  placeholder="student@college.edu"
                  required
                  value={stuForm.email}
                  onChange={(e) => setStuForm({ ...stuForm, email: e.target.value })}
                />
              </div>

              <div className="field">
                <label>Department</label>
                <input
                  type="text"
                  className="input"
                  value={stuForm.department}
                  onChange={(e) =>
                    setStuForm({ ...stuForm, department: e.target.value })
                  }
                />
              </div>

              <div className="field">
                <label>Semester</label>
                <select
                  className="select"
                  value={stuForm.semester}
                  onChange={(e) =>
                    setStuForm({ ...stuForm, semester: e.target.value })
                  }
                >
                  <option value="1">1</option>
                  <option value="3">3</option>
                  <option value="5">5</option>
                  <option value="7">7</option>
                </select>
              </div>

              <div className="field">
                <label>Section</label>
                <select
                  className="select"
                  value={stuForm.section}
                  onChange={(e) =>
                    setStuForm({ ...stuForm, section: e.target.value })
                  }
                >
                  <option value="A">A</option>
                  <option value="B">B</option>
                  <option value="C">C</option>
                </select>
              </div>

              <div
                className="field"
                style={{ gridColumn: "1 / -1", display: "flex", gap: "8px" }}
              >
                <button type="submit" className="btn btn-primary">
                  <UserPlus size={15} />
                  {editingId ? "Update Student" : "Add Student"}
                </button>
                {editingId && (
                  <button
                    type="button"
                    className="btn"
                    onClick={() => {
                      setEditingId(null);
                      setStuForm({
                        id: "",
                        name: "",
                        department: "BCA",
                        semester: "5",
                        section: "A",
                        email: "",
                      });
                    }}
                  >
                    Cancel Edit
                  </button>
                )}
              </div>
            </form>
          </section>

          <section className="panel">
            <h2>Search & Filter Students</h2>
            <div className="grid-4" style={{ marginBottom: "14px" }}>
              <input
                type="text"
                className="input"
                placeholder="Search by ID, name, or email..."
                value={filters.studentSearch}
                onChange={(e) => dispatch(setStudentSearch(e.target.value))}
              />

              <select
                className="select"
                value={filters.department}
                onChange={(e) => dispatch(setDepartmentFilter(e.target.value))}
              >
                <option value="ALL">All Departments</option>
                <option value="BCA">BCA</option>
                <option value="MCA">MCA</option>
                <option value="B.Tech">B.Tech</option>
              </select>

              <select
                className="select"
                value={filters.semester}
                onChange={(e) => dispatch(setSemesterFilter(e.target.value))}
              >
                <option value="ALL">All Semesters</option>
                <option value="1">Semester 1</option>
                <option value="3">Semester 3</option>
                <option value="5">Semester 5</option>
                <option value="7">Semester 7</option>
              </select>

              <div style={{ display: "flex", gap: "8px" }}>
                <select
                  className="select"
                  value={filters.section}
                  onChange={(e) => dispatch(setSectionFilter(e.target.value))}
                >
                  <option value="ALL">All Sections</option>
                  <option value="A">Section A</option>
                  <option value="B">Section B</option>
                  <option value="C">Section C</option>
                </select>
                <button
                  className="btn"
                  onClick={() => dispatch(resetStudentFilters())}
                >
                  Reset
                </button>
              </div>
            </div>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Department</th>
                    <th>Semester</th>
                    <th>Section</th>
                    <th>Email</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.map((stu) => (
                    <tr key={stu.id}>
                      <td>{stu.id}</td>
                      <td>{stu.name}</td>
                      <td>{stu.department}</td>
                      <td>{stu.semester}</td>
                      <td>{stu.section}</td>
                      <td>{stu.email}</td>
                      <td style={{ display: "flex", gap: "6px" }}>
                        <button
                          className="btn"
                          onClick={() => startEditStudent(stu)}
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          className="btn btn-danger"
                          onClick={() => dispatch(deleteStudent(stu.id))}
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}

      {/* TAB 3: REPORTS, THRESHOLD ALERTS, CHARTS & CSV EXPORT */}
      {activeTab === "reports" && (
        <>
          <section className="panel">
            <h2>Overall Attendance Summary</h2>
            <div className="grid-4">
              <div className="kpi-card">
                <div className="kpi-label">Total Students</div>
                <div className="kpi-value">{summary.totalStudents}</div>
              </div>
              <div className="kpi-card">
                <div className="kpi-label">Present (P) Entries</div>
                <div className="kpi-value">{summary.presentTotal}</div>
              </div>
              <div className="kpi-card">
                <div className="kpi-label">Absent (A) Entries</div>
                <div className="kpi-value">{summary.absentTotal}</div>
              </div>
              <div className="kpi-card">
                <div className="kpi-label">
                  Below {filters.thresholdPercent}% Threshold
                </div>
                <div className="kpi-value" style={{ color: "#dc2626" }}>
                  {summary.belowThresholdCount}
                </div>
              </div>
            </div>
          </section>

          <section className="panel">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "12px",
                marginBottom: "12px",
              }}
            >
              <h2>Student Attendance Percentages & Threshold Alerts</h2>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <label style={{ fontSize: "13px", fontWeight: 600 }}>
                  Threshold (%):
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  className="input"
                  style={{ width: "85px" }}
                  value={filters.thresholdPercent}
                  onChange={(e) =>
                    dispatch(setThresholdPercent(e.target.value))
                  }
                />
              </div>
            </div>

            <div className="table-wrap" style={{ marginBottom: "18px" }}>
              <table>
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Sem / Sec</th>
                    <th>Total</th>
                    <th>P</th>
                    <th>A</th>
                    <th>PL</th>
                    <th>E</th>
                    <th>Percentage</th>
                    <th>Threshold Status</th>
                  </tr>
                </thead>
                <tbody>
                  {studentStats.map((st) => (
                    <tr key={st.id}>
                      <td>
                        {st.id} — {st.name}
                      </td>
                      <td>
                        {st.semester} / {st.section}
                      </td>
                      <td>{st.totalClasses}</td>
                      <td>{st.presentCount}</td>
                      <td>{st.absentCount}</td>
                      <td>{st.plCount}</td>
                      <td>{st.officialCount}</td>
                      <td>
                        <strong>{st.percentage}%</strong>
                      </td>
                      <td>
                        {st.totalClasses === 0 ? (
                          <span className="badge badge-e">No Records</span>
                        ) : st.belowThreshold ? (
                          <span className="badge badge-a">
                            Below {filters.thresholdPercent}%
                          </span>
                        ) : (
                          <span className="badge badge-p">Safe</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <h2>Attendance Percentage Chart</h2>
            <div>
              {studentStats.map((st) => (
                <div key={st.id} className="bar-row">
                  <div className="bar-meta">
                    <span>
                      {st.name} ({st.id})
                    </span>
                    <span>{st.percentage}%</span>
                  </div>
                  <div className="bar-track">
                    <div
                      className={`bar-fill ${st.belowThreshold ? "bar-fill-low" : ""}`}
                      style={{ width: `${Math.min(100, st.percentage)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="panel">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "10px",
                marginBottom: "12px",
              }}
            >
              <h2>Daily / Monthly Attendance Report & CSV Export</h2>
              <button className="btn btn-primary" onClick={handleExportCsv}>
                <Download size={15} /> Export CSV ({reportRecords.length})
              </button>
            </div>

            <div className="grid-4" style={{ marginBottom: "14px" }}>
              <div className="field">
                <label>Report Grouping</label>
                <select
                  className="select"
                  value={filters.reportPeriod}
                  onChange={(e) =>
                    dispatch(setReportFilters({ reportPeriod: e.target.value }))
                  }
                >
                  <option value="daily">Daily (YYYY-MM-DD)</option>
                  <option value="monthly">Monthly (YYYY-MM)</option>
                </select>
              </div>

              <div className="field">
                <label>Student</label>
                <select
                  className="select"
                  value={filters.reportStudentId}
                  onChange={(e) =>
                    dispatch(setReportFilters({ reportStudentId: e.target.value }))
                  }
                >
                  <option value="ALL">All Students</option>
                  {allStudents.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.id} - {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label>Subject</label>
                <select
                  className="select"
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
              </div>

              <div className="field">
                <label>Semester</label>
                <select
                  className="select"
                  value={filters.reportSemester}
                  onChange={(e) =>
                    dispatch(setReportFilters({ reportSemester: e.target.value }))
                  }
                >
                  <option value="ALL">All Semesters</option>
                  <option value="1">1</option>
                  <option value="3">3</option>
                  <option value="5">5</option>
                  <option value="7">7</option>
                </select>
              </div>

              <div className="field">
                <label>From Date</label>
                <input
                  type="date"
                  className="input"
                  value={filters.reportStartDate}
                  onChange={(e) =>
                    dispatch(setReportFilters({ reportStartDate: e.target.value }))
                  }
                />
              </div>

              <div className="field">
                <label>To Date</label>
                <input
                  type="date"
                  className="input"
                  value={filters.reportEndDate}
                  onChange={(e) =>
                    dispatch(setReportFilters({ reportEndDate: e.target.value }))
                  }
                />
              </div>
            </div>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Period</th>
                    <th>Date</th>
                    <th>Student</th>
                    <th>Subject</th>
                    <th>Sem / Sec</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {reportRecords.map((r) => (
                    <tr key={r.id}>
                      <td>{r.periodKey}</td>
                      <td>{r.date}</td>
                      <td>
                        {r.studentId} — {r.studentName}
                      </td>
                      <td>
                        {r.subjectCode} — {r.subjectName}
                      </td>
                      <td>
                        {r.semester} / {r.section}
                      </td>
                      <td>
                        <StatusBadge code={r.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
