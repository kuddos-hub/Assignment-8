import React from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  selectSessionSummary,
  selectStudentAttendancePercentages,
  selectLowAttendanceStudents,
  selectFilters,
} from "../features/attendance/attendanceSelectors";
import { setLowAttendanceThreshold } from "../features/filters/filtersSlice";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  ReferenceLine,
} from "recharts";
import { AlertTriangle, Users, UserCheck, UserX, Clock } from "lucide-react";

export default function DashboardStats() {
  const dispatch = useDispatch();
  const summary = useSelector(selectSessionSummary);
  const studentStats = useSelector(selectStudentAttendancePercentages);
  const lowAttendanceStudents = useSelector(selectLowAttendanceStudents);
  const filters = useSelector(selectFilters);

  const chartData = studentStats.map((s) => ({
    name: s.name.split(" ")[0],
    fullName: s.name,
    id: s.id,
    percentage: s.percentage,
  }));

  return (
    <div className="dashboard-stack">
      <div className="kpi-grid">
        <div className="kpi-card">
          <Users size={20} />
          <div>
            <span>Total Students</span>
            <h3>{summary.totalStudents}</h3>
          </div>
        </div>

        <div className="kpi-card kpi-green">
          <UserCheck size={20} />
          <div>
            <span>Present (Session)</span>
            <h3>{summary.presentStudents}</h3>
          </div>
        </div>

        <div className="kpi-card kpi-red">
          <UserX size={20} />
          <div>
            <span>Absent (Session)</span>
            <h3>{summary.absentStudents}</h3>
          </div>
        </div>

        <div className="kpi-card kpi-amber">
          <Clock size={20} />
          <div>
            <span>Late Arrivals</span>
            <h3>{summary.lateStudents}</h3>
          </div>
        </div>

        <div className="kpi-card kpi-blue">
          <div>
            <span>Internship Placed (PL)</span>
            <h3>{summary.placedStudents}</h3>
          </div>
        </div>

        <div className="kpi-card kpi-purple">
          <div>
            <span>Official Engagement (E)</span>
            <h3>{summary.officialEngagementStudents}</h3>
          </div>
        </div>
      </div>

      <div className="analytics-grid">
        <div className="card">
          <div className="section-header">
            <h2>Attendance Percentage Overview</h2>
            <label className="threshold-control">
              Low Threshold (%):
              <input
                type="number"
                min="0"
                max="100"
                value={filters.lowAttendanceThreshold}
                onChange={(e) =>
                  dispatch(setLowAttendanceThreshold(e.target.value))
                }
              />
            </label>
          </div>

          <div style={{ width: "100%", height: 260 }}>
            <ResponsiveContainer>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis domain={[0, 100]} unit="%" />
                <Tooltip
                  formatter={(value) => [`${value}%`, "Attendance"]}
                  labelFormatter={(label, payload) =>
                    payload?.[0]?.payload?.fullName || label
                  }
                />
                <ReferenceLine
                  y={filters.lowAttendanceThreshold}
                  stroke="#dc2626"
                  strokeDasharray="4 4"
                />
                <Bar dataKey="percentage" fill="#2563eb" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="section-header">
            <h2>
              <AlertTriangle size={18} color="#dc2626" /> Low Attendance Alerts (
              {"<"} {filters.lowAttendanceThreshold}%)
            </h2>
            <span className="badge badge-danger">
              {lowAttendanceStudents.length} Flagged
            </span>
          </div>

          {lowAttendanceStudents.length === 0 ? (
            <p className="muted-text">
              No students currently fall below {filters.lowAttendanceThreshold}%
              attendance.
            </p>
          ) : (
            <ul className="alert-list">
              {lowAttendanceStudents.map((s) => (
                <li key={s.id} className="alert-item">
                  <div>
                    <strong>
                      {s.name} ({s.id})
                    </strong>
                    <div className="muted-text">
                      {s.creditedClasses}/{s.totalClasses} classes credited
                    </div>
                  </div>
                  <span className="badge badge-danger">{s.percentage}%</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="card">
        <h2>Student & Subject-Wise Breakdown</h2>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Student</th>
                <th>Overall %</th>
                <th>Credited / Total</th>
                <th>Subject-Wise Percentages</th>
              </tr>
            </thead>
            <tbody>
              {studentStats.map((s) => (
                <tr key={s.id}>
                  <td>
                    <strong>{s.name}</strong> ({s.id})
                  </td>
                  <td>
                    <span
                      className={`pill ${
                        s.isBelowThreshold ? "pill-danger" : "pill-saved"
                      }`}
                    >
                      {s.percentage}%
                    </span>
                  </td>
                  <td>
                    {s.creditedClasses} / {s.totalClasses}
                  </td>
                  <td>
                    {s.subjectBreakdown.length === 0 ? (
                      <span className="muted-text">No records yet</span>
                    ) : (
                      <div className="subject-chips">
                        {s.subjectBreakdown.map((sub) => (
                          <span key={sub.subjectId} className="chip">
                            {sub.subjectName}: <strong>{sub.percentage}%</strong>
                          </span>
                        ))}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}