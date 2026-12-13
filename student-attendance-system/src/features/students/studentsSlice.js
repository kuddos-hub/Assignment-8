import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

const FALLBACK_STUDENTS = [
  { id: 1, name: "Aarav Sharma", rollNo: "101", department: "BCA" },
  { id: 2, name: "Diya Sen", rollNo: "102", department: "BCA" },
  { id: 3, name: "Rohan Das", rollNo: "103", department: "BCA" },
];

export const fetchInitialStudents = createAsyncThunk(
  "students/fetchInitialStudents",
  async () => {
    return FALLBACK_STUDENTS;
  }
);

const studentsSlice = createSlice({
  name: "students",
  initialState: {
    list: [],
    status: "idle",
    error: null,
  },
  reducers: {
    addStudent(state, action) {
      state.list.push(action.payload);
    },
    updateStudent(state, action) {
      const idx = state.list.findIndex((s) => s.id === action.payload.id);
      if (idx !== -1) {
        state.list[idx] = action.payload;
      }
    },
    deleteStudent(state, action) {
      state.list = state.list.filter((s) => s.id !== action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchInitialStudents.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchInitialStudents.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.list = Array.isArray(action.payload) ? action.payload : [];
      })
      .addCase(fetchInitialStudents.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message;
      });
  },
});

export const { addStudent, updateStudent, deleteStudent } =
  studentsSlice.actions;
export default studentsSlice.reducer;
