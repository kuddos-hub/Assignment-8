export const initialSubjects = [
  { id: "SUB-101", code: "BCA-701", name: "Data Analytics with Python" },
  { id: "SUB-102", code: "BCA-702", name: "Software Testing & QA" },
  { id: "SUB-103", code: "BCA-703", name: "Advanced Web Development" },
];

export const initialStudents = [
  {
    id: "STU-101",
    name: "Aarav Sharma",
    department: "BCA",
    semester: "7",
    section: "A",
    email: "aarav@college.edu",
  },
  {
    id: "STU-102",
    name: "Priya Das",
    department: "BCA",
    semester: "7",
    section: "A",
    email: "priya@college.edu",
  },
  {
    id: "STU-103",
    name: "Rohan Verma",
    department: "BCA",
    semester: "7",
    section: "B",
    email: "rohan@college.edu",
  },
  {
    id: "STU-104",
    name: "Sneha Roy",
    department: "B.Tech",
    semester: "5",
    section: "A",
    email: "sneha@college.edu",
  },
];

export const initialAttendance = {
  "STU-101__SUB-101__2026-12-10": {
    key: "STU-101__SUB-101__2026-12-10",
    studentId: "STU-101",
    subjectId: "SUB-101",
    date: "2026-12-10",
    status: "P",
    isLate: false,
  },
  "STU-102__SUB-101__2026-12-10": {
    key: "STU-102__SUB-101__2026-12-10",
    studentId: "STU-102",
    subjectId: "SUB-101",
    date: "2026-12-10",
    status: "A",
    isLate: false,
  },
};