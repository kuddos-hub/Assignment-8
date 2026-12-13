import {
  configureStore,
  createSlice,
  createAsyncThunk,
  createSelector,
} from "@reduxjs/toolkit";

const STORAGE_KEY = "attendance_redux_system_v1";

const DEFAULT_SUBJECTS = [
  { id: "SUB-CS501", code: "CS501", name: "Database Management Systems", department: "BCA", semester: "5", section: "A" },
  { id: "SUB-CS502", code: "CS502", name: "Computer Networks", department: "BCA", semester: "5", section: "A" },
  { id: "SUB-CS503", code: "CS503", name: "Operating Systems", department: "BCA", semester: "5", section: "B" },
  { id: "SUB-CS701", code: "CS701", name: "Data Analytics & R", department: "BCA", semester: "7", section: "A" },
];

const DEFAULT_STUDENTS = [
  {
    id: "STU-101",
    name: "Aarav Sen",
    department: "BCA",
    semester: "5",
    section: "A",
    email: "aarav.sen@example.edu",
  },
  {
    id: "STU-102",
    name: "Riya Chatterjee",
    department: "BCA",
    semester: "5",
    section: "A",
    email: "riya.c@example.edu",
  },
  {
    id: "STU-103",
    name: "Kabir Roy",
    department: "BCA",
    semester: "5",
    section: "A",
    email: "kabir.roy@example.edu",
  },
  {
    id: "STU-104",
    name: "Ananya Das",
    department: "BCA",
    semester: "5",
    section: "B",
    email: "ananya.das@example.edu",
  },
  {
    id: "STU-105",
    name: " Rohan Mukherjee",
    department: "BCA",
    semester: "7",
    section: "A",
    email: "rohan.m@example.edu",
  },
];

const todayStr = new Date().toISOString().slice(0, 10);

const DEFAULT_RECORDS = [
  {
    id: "ATT-1",
    studentId: "STU-101",
    subjectId: "SUB-CS501",
    date: todayStr,
    semester: "5",
    section: "A",
    status: "P",
  },
  {
    id: "ATT-2",
    studentId: "STU-102",
    subjectId: "SUB-CS501",
    date: todayStr,
    semester: "5",
    section: "A",
    status: "A",
  },
  {
    id: "ATT-3",
    studentId: "STU-103",
    subjectId: "SUB-CS501",
    date: todayStr,
    semester: "5",
    section: "A",
    status: "PL",
  },
  {
    id: "ATT-4",
    studentId: "STU-101",
    subjectId: "SUB-CS501",
    date: "2026-12-01",
    semester: "5",
    section: "A",
    status: "P",
  },
  {
    id: "ATT-5",
    studentId: "STU-102",
    subjectId: "SUB-CS501",
    date: "2026-12-01",
    semester: "5",
    section: "A",
    status: "A",
  },
  {
    id: "ATT-6",
    studentId: "STU-103",
    subjectId: "SUB-CS501",
    date: "2026-12-01",
    semester: "5",
    section: "A",
    status: "E",
  },
];

function loadPersistedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return undefined;
    return JSON.parse(raw);
  } catch {
    return undefined;
  }
}

function savePersistedState(state) {
  try {
    const payload = {
      students: state.students,
      subjects: state.subjects,
      attendance: state.attendance,
      filters: state.filters,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors
  }
}

export const loadInitialAttendanceData = createAsyncThunk(
  "attendance/loadInitialData",
  async (_, { getState, rejectWithValue }) => {
    try {
      await new Promise((resolve) => setTimeout(resolve, 350));
      const { students, subjects, attendance } = getState();
      return {
        students: students.items.length ? students.items : DEFAULT_STUDENTS,
        subjects: subjects.items.length ? subjects.items : DEFAULT_SUBJECTS,
        records: attendance.records,
      };
    } catch (err) {
      return rejectWithValue(err?.message || "Failed to load attendance data");
    }
  }
);

const studentsSlice = createSlice({
  name: "students",
  initialState: {
    items: DEFAULT_STUDENTS,
  },
  reducers: {
    addStudent: (state, action) => {
      const payload = action.payload;
      const cleanId = (payload.id || `STU-${Date.now().toString().slice(-4)}`).trim();
      const exists = state.items.some(
        (s) => s.id.toLowerCase() === cleanId.toLowerCase()
      );
      if (exists) return;

      state.items.push({
        id: cleanId,
        name: payload.name.trim(),
        department: payload.department.trim() || "BCA",
        semester: String(payload.semester || "5").trim(),
        section: String(payload.section || "A").trim().toUpperCase(),
        email: payload.email.trim(),
      });
    },
    updateStudent: (state, action) => {
      const { id, changes } = action.payload;
      const idx = state.items.findIndex((s) => s.id === id);
      if (idx !== -1) {
        state.items[idx] = {
          ...state.items[idx],
          ...changes,
          section: changes.section
            ? String(changes.section).trim().toUpperCase()
            : state.items[idx].section,
          semester: changes.semester
            ? String(changes.semester).trim()
            : state.items[idx].semester,
        };
      }
    },
    deleteStudent: (state, action) => {
      const studentId = action.payload;
      state.items = state.items.filter((s) => s.id !== studentId);
    },
  },
  extraReducers: (builder) => {
    builder.addCase(loadInitialAttendanceData.fulfilled, (state, action) => {
      state.items = action.payload.students;
    });
  },
});

const subjectsSlice = createSlice({
  name: "subjects",
  initialState: {
    items: DEFAULT_SUBJECTS,
  },
  reducers: {
    addSubject: (state, action) => {
      const { code, name, department, semester, section } = action.payload;
      const cleanCode = code.trim().toUpperCase();
      if (!cleanCode || !name.trim()) return;
      state.items.push({
        id: `SUB-${cleanCode}-${Date.now().toString().slice(-3)}`,
        code: cleanCode,
        name: name.trim(),
        department: (department || "BCA").trim(),
        semester: String(semester || "5").trim(),
        section: String(section || "A").trim().toUpperCase(),
      });
    },
  },
  extraReducers: (builder) => {
    builder.addCase(loadInitialAttendanceData.fulfilled, (state, action) => {
      state.items = action.payload.subjects;
    });
  },
});

const attendanceSlice = createSlice({
  name: "attendance",
  initialState: {
    records: DEFAULT_RECORDS,
    status: "idle", // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null,
    feedback: null,
  },
  reducers: {
    markAttendanceRecord: (state, action) => {
      const { studentId, subjectId, date, semester, section, status } = action.payload;
      if (!studentId || !subjectId || !date || !status) return;

      const duplicate = state.records.find(
        (r) =>
          r.studentId === studentId &&
          r.subjectId === subjectId &&
          r.date === date
      );

      if (duplicate) {
        state.feedback = {
          type: "error",
          message: `Duplicate skipped: Attendance already marked for ${studentId} on ${date} in this subject. Use Edit/Update instead.`,
        };
        return;
      }

      state.records.push({
        id: `ATT-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        studentId,
        subjectId,
        date,
        semester: String(semester || "5"),
        section: String(section || "A").toUpperCase(),
        status,
      });

      state.feedback = {
        type: "success",
        message: `Attendance (${status}) saved for ${studentId} on ${date}.`,
      };
    },
    bulkMarkClassAttendance: (state, action) => {
      const { entries, subjectId, date, semester, section } = action.payload;
      let addedCount = 0;
      let skippedDuplicates = 0;

      entries.forEach(({ studentId, status }) => {
        if (!status) return;
        const alreadyExists = state.records.some(
          (r) =>
            r.studentId === studentId &&
            r.subjectId === subjectId &&
            r.date === date
        );
        if (alreadyExists) {
          skippedDuplicates += 1;
        } else {
          state.records.push({
            id: `ATT-${Date.now()}-${studentId}-${Math.random().toString(36).slice(2, 5)}`,
            studentId,
            subjectId,
            date,
            semester: String(semester || "5"),
            section: String(section || "A").toUpperCase(),
            status,
          });
          addedCount += 1;
        }
      });

      state.feedback = {
        type: addedCount > 0 ? "success" : "error",
        message: `Batch save: ${addedCount} added, ${skippedDuplicates} duplicate(s) prevented for ${date}.`,
      };
    },
    updateAttendanceStatus: (state, action) => {
      const { recordId, status } = action.payload;
      const rec = state.records.find((r) => r.id === recordId);
      if (rec) {
        rec.status = status;
        state.feedback = {
          type: "success",
          message: `Updated record ${rec.id} status to ${status}.`,
        };
      }
    },
    deleteAttendanceRecord: (state, action) => {
      state.records = state.records.filter((r) => r.id !== action.payload);
      state.feedback = {
        type: "success",
        message: "Attendance record removed.",
      };
    },
    clearAttendanceFeedback: (state) => {
      state.feedback = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadInitialAttendanceData.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(loadInitialAttendanceData.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.records = action.payload.records;
      })
      .addCase(loadInitialAttendanceData.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || "Could not load records";
      });
  },
});

const filtersSlice = createSlice({
  name: "filters",
  initialState: {
    studentSearch: "",
    department: "ALL",
    semester: "ALL",
    section: "ALL",
    classDate: todayStr,
    classSubjectId: "SUB-CS501",
    classSemester: "5",
    classSection: "A",
    thresholdPercent: 45,
    reportStudentId: "ALL",
    reportSubjectId: "ALL",
    reportSemester: "ALL",
    reportStartDate: "",
    reportEndDate: "",
    reportPeriod: "daily", // 'daily' | 'monthly'
  },
  reducers: {
    setStudentSearch: (state, action) => {
      state.studentSearch = action.payload;
    },
    setDepartmentFilter: (state, action) => {
      state.department = action.payload;
    },
    setSemesterFilter: (state, action) => {
      state.semester = action.payload;
    },
    setSectionFilter: (state, action) => {
      state.section = action.payload;
    },
    setClassContext: (state, action) => {
      Object.assign(state, action.payload);
    },
    setThresholdPercent: (state, action) => {
      const num = Number(action.payload);
      state.thresholdPercent = Number.isNaN(num) ? 45 : Math.max(0, Math.min(100, num));
    },
    setReportFilters: (state, action) => {
      Object.assign(state, action.payload);
    },
    resetStudentFilters: (state) => {
      state.studentSearch = "";
      state.department = "ALL";
      state.semester = "ALL";
      state.section = "ALL";
    },
  },
});

const loggerMiddleware = (storeAPI) => (next) => (action) => {
  const result = next(action);
  if (typeof action?.type === "string" && !action.type.startsWith("filters/setStudentSearch")) {
    const state = storeAPI.getState();
    savePersistedState(state);
  }
  return result;
};

const persisted = loadPersistedState();

export const store = configureStore({
  reducer: {
    students: studentsSlice.reducer,
    subjects: subjectsSlice.reducer,
    attendance: attendanceSlice.reducer,
    filters: filtersSlice.reducer,
  },
  preloadedState: persisted,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(loggerMiddleware),
});

// Selectors
export const selectAllStudents = (state) => state.students.items;
export const selectAllSubjects = (state) => state.subjects.items;
export const selectAttendanceRecords = (state) => state.attendance.records;
export const selectFilters = (state) => state.filters;

export const selectFilteredStudents = createSelector(
  [selectAllStudents, selectFilters],
  (students, filters) => {
    const q = filters.studentSearch.trim().toLowerCase();
    return students.filter((s) => {
      const matchesQuery =
        !q ||
        s.id.toLowerCase().includes(q) ||
        s.name.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q);
      const matchesDept =
        filters.department === "ALL" || s.department === filters.department;
      const matchesSem =
        filters.semester === "ALL" || String(s.semester) === String(filters.semester);
      const matchesSec =
        filters.section === "ALL" || s.section === filters.section;
      return matchesQuery && matchesDept && matchesSem && matchesSec;
    });
  }
);

export const selectClassRoster = createSelector(
  [selectAllStudents, selectFilters],
  (students, filters) =>
    students.filter(
      (s) =>
        String(s.semester) === String(filters.classSemester) &&
        s.section === filters.classSection
    )
);

export const selectStudentAttendanceStats = createSelector(
  [selectAllStudents, selectAttendanceRecords, selectFilters],
  (students, records, filters) => {
    const threshold = filters.thresholdPercent ?? 45;

    return students.map((student) => {
      const stuRecords = records.filter((r) => r.studentId === student.id);
      const totalClasses = stuRecords.length;
      const presentCount = stuRecords.filter((r) => r.status === "P").length;
      const absentCount = stuRecords.filter((r) => r.status === "A").length;
      const plCount = stuRecords.filter((r) => r.status === "PL").length;
      const officialCount = stuRecords.filter((r) => r.status === "E").length;

      // Credit P, PL, and E toward attended/excused sessions out of total recorded sessions
      const attendedEquivalent = presentCount + plCount + officialCount;
      const percentage =
        totalClasses > 0
          ? Number(((attendedEquivalent / totalClasses) * 100).toFixed(1))
          : 0;

      return {
        ...student,
        totalClasses,
        presentCount,
        absentCount,
        plCount,
        officialCount,
        percentage,
        belowThreshold: totalClasses > 0 ? percentage < threshold : false,
      };
    });
  }
);

export const selectOverallSummary = createSelector(
  [selectAllStudents, selectAttendanceRecords, selectStudentAttendanceStats],
  (students, records, studentStats) => {
    const totalStudents = students.length;
    const presentTotal = records.filter((r) => r.status === "P").length;
    const absentTotal = records.filter((r) => r.status === "A").length;
    const plTotal = records.filter((r) => r.status === "PL").length;
    const officialTotal = records.filter((r) => r.status === "E").length;
    const belowThresholdCount = studentStats.filter((s) => s.belowThreshold).length;

    return {
      totalStudents,
      totalRecords: records.length,
      presentTotal,
      absentTotal,
      plTotal,
      officialTotal,
      belowThresholdCount,
    };
  }
);

export const selectFilteredReportRecords = createSelector(
  [selectAttendanceRecords, selectAllStudents, selectAllSubjects, selectFilters],
  (records, students, subjects, filters) => {
    const studentMap = Object.fromEntries(students.map((s) => [s.id, s]));
    const subjectMap = Object.fromEntries(subjects.map((sub) => [sub.id, sub]));

    return records
      .filter((r) => {
        if (filters.reportStudentId !== "ALL" && r.studentId !== filters.reportStudentId) {
          return false;
        }
        if (filters.reportSubjectId !== "ALL" && r.subjectId !== filters.reportSubjectId) {
          return false;
        }
        if (
          filters.reportSemester !== "ALL" &&
          String(r.semester) !== String(filters.reportSemester)
        ) {
          return false;
        }
        if (filters.reportStartDate && r.date < filters.reportStartDate) {
          return false;
        }
        if (filters.reportEndDate && r.date > filters.reportEndDate) {
          return false;
        }
        return true;
      })
      .map((r) => {
        const stu = studentMap[r.studentId];
        const sub = subjectMap[r.subjectId];
        const periodKey =
          filters.reportPeriod === "monthly" ? r.date.slice(0, 7) : r.date;
        return {
          ...r,
          studentName: stu ? stu.name : r.studentId,
          department: stu ? stu.department : "N/A",
          subjectCode: sub ? sub.code : r.subjectId,
          subjectName: sub ? sub.name : r.subjectId,
          periodKey,
        };
      })
      .sort((a, b) => (a.date < b.date ? 1 : -1));
  }
);

export const { addStudent, updateStudent, deleteStudent } = studentsSlice.actions;
export const { addSubject } = subjectsSlice.actions;
export const {
  markAttendanceRecord,
  bulkMarkClassAttendance,
  updateAttendanceStatus,
  deleteAttendanceRecord,
  clearAttendanceFeedback,
} = attendanceSlice.actions;
export const {
  setStudentSearch,
  setDepartmentFilter,
  setSemesterFilter,
  setSectionFilter,
  setClassContext,
  setThresholdPercent,
  setReportFilters,
  resetStudentFilters,
} = filtersSlice.actions;