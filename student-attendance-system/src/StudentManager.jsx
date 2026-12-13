import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  addStudent,
  updateStudent,
  deleteStudent,
} from "../features/students/studentsSlice";
import {
  setSearchQuery,
  setDepartmentFilter,
  setSemesterFilter,
  setSectionFilter,
} from "../features/filters/filtersSlice";
import {
  selectFilteredStudents,
  selectFilters,
  selectStudents,
} from "../features/attendance/attendanceSelectors";
import { UserPlus, Pencil, Trash2, Search } from "lucide-react";

const emptyForm = {
  id: "",
  name: "",
  department: "BCA",
  semester: "7",
  section: "A",
  email: "",
};

export default function StudentManager() {
  const dispatch = useDispatch();
  const allStudents = useSelector(selectStudents);
  const filteredStudents = useSelector(selectFilteredStudents);
  const filters = useSelector(selectFilters);

  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [formError, setFormError] = useState("");

  const departments = ["ALL", ...new Set(allStudents.map((s) => s.department))];
  const semesters = ["ALL", ...new Set(allStudents.map((s) => String(s.semester)))];
  const sections = ["ALL", ...new Set(allStudents.map((s) => s.section))];

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError("");

    if (!form.id.trim() || !form.name.trim()) {
      setFormError("Student ID and Name are required.");
      return;
    }

    if (editingId) {
      dispatch(updateStudent(form));
      setEditingId(null);
    } else {
      const exists = allStudents.some(
        (s) => s.id.toLowerCase() === form.id.trim().toLowerCase()
      );
      if (exists) {
        setFormError(`Student ID "${form.id.trim()}" already exists.`);
        return;
      }
      dispatch(addStudent(form));
    }
    setForm(emptyForm);
  };

  const handleEdit = (student) => {
    setEditingId(student.id);
    setForm({
      id: student.id,
      name: student.name,
      department: student.department,
      semester: student.semester,
      section: student.section,
      email: student.email || "",
    });
    setFormError("");
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setForm(emptyForm);
    setFormError("");
  };

  return (
    <div className="card">
      <div className="section-header">
        <h2>Student Management</h2>
        <span className="badge">{filteredStudents.length} Students</span>
      </div>

      <form onSubmit={handleSubmit} className="student-form">
        <input
          type="text"
          placeholder="Student ID (e.g., STU-105)"
          value={form.id}
          disabled={Boolean(editingId)}
          onChange={(e) => setForm({ ...form, id: e.target.value })}
        />
        <input
          type="text"
          placeholder="Full Name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />
        <input
          type="text"
          placeholder="Department (e.g., BCA)"
          value={form.department}
          onChange={(e) => setForm({ ...form, department: e.target.value })}
        />
        <input
          type="text"
          placeholder="Semester (e.g., 7)"
          value={form.semester}
          onChange={(e) => setForm({ ...form, semester: e.target.value })}
        />
        <input
          type="text"
          placeholder="Section (e.g., A)"
          value={form.section}
          onChange={(e) => setForm({ ...form, section: e.target.value })}
        />
        <input
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />

        <div className="form-actions">
          <button type="submit" className="btn-primary">
            <UserPlus size={16} />
            {editingId ? "Update Student" : "Add Student"}
          </button>
          {editingId && (
            <button type="button" className="btn-secondary" onClick={handleCancelEdit}>
              Cancel
            </button>
          )}
        </div>
      </form>

      {formError && <p className="error-text">{formError}</p>}

      <div className="filter-bar">
        <div className="search-box">
          <Search size={16} />
          <input
            type="text"
            placeholder="Search by Student ID or Name..."
            value={filters.searchQuery}
            onChange={(e) => dispatch(setSearchQuery(e.target.value))}
          />
        </div>

        <select
          value={filters.department}
          onChange={(e) => dispatch(setDepartmentFilter(e.target.value))}
        >
          {departments.map((d) => (
            <option key={d} value={d}>
              {d === "ALL" ? "All Departments" : d}
            </option>
          ))}
        </select>

        <select
          value={filters.semester}
          onChange={(e) => dispatch(setSemesterFilter(e.target.value))}
        >
          {semesters.map((sem) => (
            <option key={sem} value={sem}>
              {sem === "ALL" ? "All Semesters" : `Sem ${sem}`}
            </option>
          ))}
        </select>

        <select
          value={filters.section}
          onChange={(e) => dispatch(setSectionFilter(e.target.value))}
        >
          {sections.map((sec) => (
            <option key={sec} value={sec}>
              {sec === "ALL" ? "All Sections" : `Sec ${sec}`}
            </option>
          ))}
        </select>
      </div>

      <div className="table-wrapper">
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
            {filteredStudents.length === 0 ? (
              <tr>
                <td colSpan="7" className="empty-cell">
                  No students match current filters.
                </td>
              </tr>
            ) : (
              filteredStudents.map((s) => (
                <tr key={s.id}>
                  <td><strong>{s.id}</strong></td>
                  <td>{s.name}</td>
                  <td>{s.department}</td>
                  <td>{s.semester}</td>
                  <td>{s.section}</td>
                  <td>{s.email || "-"}</td>
                  <td className="action-btns">
                    <button
                      type="button"
                      className="icon-btn edit"
                      title="Edit Student"
                      onClick={() => handleEdit(s)}
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      type="button"
                      className="icon-btn delete"
                      title="Delete Student"
                      onClick={() => dispatch(deleteStudent(s.id))}
                    >
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}