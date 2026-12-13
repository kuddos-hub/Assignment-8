import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  records: {},
  status: "idle",
  error: null,
};

const attendanceSlice = createSlice({
  name: "attendance",
  initialState,
  reducers: {
    markAttendance(state, action) {
      const { date, studentId, status } = action.payload || {};
      if (!date || !studentId) return;
      if (!state.records[date]) {
        state.records[date] = {};
      }
      state.records[date][studentId] = status;
    },
    setAttendanceForDate(state, action) {
      const { date, records } = action.payload || {};
      if (!date) return;
      state.records[date] = records || {};
    },
    clearAttendance(state) {
      state.records = {};
    },
  },
});

export const { markAttendance, setAttendanceForDate, clearAttendance } =
  attendanceSlice.actions;

export default attendanceSlice.reducer;
