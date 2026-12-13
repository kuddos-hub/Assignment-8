import { createSelector } from "@reduxjs/toolkit";

export const selectStudents = (state) => state.students.items;
export const selectSubjects = (state) => state.students.subjects;
export const selectFilters = (state) => state.filters;
export const selectAttendanceRecords = (state) =>
  Object.values(state.attendance.recordsByKey);

export const selectFilteredStudents = createSelector(
  [selectStudents, selectFilters],
  (students, filters) => {
    const q = filters.searchQuery.trim().toLowerCase();
    return students.filter((s) => {
      const matchesQuery =
        !q ||
        s.id.toLowerCase().includes(q) ||
        s.name.toLowerCase().includes(q);
      const matchesDept =
        filters.department === "ALL" || s.department === filters.department;
      const matchesSem =
        filters.semester === "ALL" ||
        String(s.semester) === String(filters.semester);
      const matchesSec =
        filters.section === "ALL" || s.section === filters.section;
      return matchesQuery && matchesDept && matchesSem && matchesSec;
    });
  }
);

export const selectSessionSummary = createSelector(
  [selectFilteredStudents, selectAttendanceRecords, selectFilters],
  (students, records, filters) => {
    const studentIds = new Set(students.map((s) => s.id));
    const sessionRecords = records.filter(
      (r) =>
        studentIds.has(r.studentId) &&
        r.subjectId === filters.selectedSubjectId &&
        r.date === filters.selectedDate
    );

    let presentCount = 0;
    let absentCount = 0;
    let lateCount = 0;
    let placedCount = 0;
    let officialEngagementCount = 0;

    sessionRecords.forEach((r) => {
      if (r.status === "P") presentCount += 1;
      if (r.status === "A") absentCount += 1;
      if (r.status === "PL") placedCount += 1;
      if (r.status === "E") officialEngagementCount += 1;
      if (r.isLate) lateCount += 1;
    });

    return {
      totalStudents: students.length,
      presentStudents: presentCount,
      absentStudents: absentCount,
      lateStudents: lateCount,
      placedStudents: placedCount,
      officialEngagementStudents: officialEngagementCount,
    };
  }
);

export const selectStudentAttendancePercentages = createSelector(
  [selectStudents, selectAttendanceRecords, selectSubjects, selectFilters],
  (students, records, subjects, filters) => {
    const subjectMap = Object.fromEntries(
      subjects.map((sub) => [sub.id, sub.name])
    );

    return students.map((student) => {
      const studentRecs = records.filter((r) => {
        const matchesStudent = r.studentId === student.id;
        const matchesSubject =
          filters.reportSubjectId === "ALL" ||
          r.subjectId === filters.reportSubjectId;
        const afterStart =
          !filters.reportStartDate || r.date >= filters.reportStartDate;
        const beforeEnd =
          !filters.reportEndDate || r.date <= filters.reportEndDate;
        return matchesStudent && matchesSubject && afterStart && beforeEnd;
      });

      const totalClasses = studentRecs.length;
      const creditedClasses = studentRecs.filter((r) =>
        ["P", "PL", "E"].includes(r.status)
      ).length;

      const percentage =
        totalClasses > 0
          ? Number(((creditedClasses / totalClasses) * 100).toFixed(1))
          : 0;

      const bySubject = {};
      studentRecs.forEach((r) => {
        if (!bySubject[r.subjectId]) {
          bySubject[r.subjectId] = {
            subjectId: r.subjectId,
            subjectName: subjectMap[r.subjectId] || r.subjectId,
            total: 0,
            credited: 0,
          };
        }
        bySubject[r.subjectId].total += 1;
        if (["P", "PL", "E"].includes(r.status)) {
          bySubject[r.subjectId].credited += 1;
        }
      });

      const subjectBreakdown = Object.values(bySubject).map((item) => ({
        ...item,
        percentage:
          item.total > 0
            ? Number(((item.credited / item.total) * 100).toFixed(1))
            : 0,
      }));

      return {
        ...student,
        totalClasses,
        creditedClasses,
        percentage,
        isBelowThreshold:
          totalClasses > 0 && percentage < filters.lowAttendanceThreshold,
        subjectBreakdown,
      };
    });
  }
);

export const selectLowAttendanceStudents = createSelector(
  [selectStudentAttendancePercentages],
  (studentStats) => studentStats.filter((s) => s.isBelowThreshold)
);

export const selectFilteredReportRecords = createSelector(
  [selectStudents, selectSubjects, selectAttendanceRecords, selectFilters],
  (students, subjects, records, filters) => {
    const studentMap = Object.fromEntries(students.map((s) => [s.id, s]));
    const subjectMap = Object.fromEntries(
      subjects.map((sub) => [sub.id, sub])
    );

    return records
      .filter((r) => {
        const student = studentMap[r.studentId];
        if (!student) return false;

        if (
          filters.reportStudentId !== "ALL" &&
          r.studentId !== filters.reportStudentId
        ) {
          return false;
        }
        if (
          filters.reportSubjectId !== "ALL" &&
          r.subjectId !== filters.reportSubjectId
        ) {
          return false;
        }
        if (
          filters.semester !== "ALL" &&
          String(student.semester) !== String(filters.semester)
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
        const student = studentMap[r.studentId];
        const subject = subjectMap[r.subjectId];
        return {
          ...r,
          studentName: student?.name || r.studentId,
          department: student?.department || "",
          semester: student?.semester || "",
          section: student?.section || "",
          subjectName: subject?.name || r.subjectId,
        };
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }
);