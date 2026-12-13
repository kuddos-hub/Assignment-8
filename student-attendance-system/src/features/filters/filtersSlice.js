import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  search: "",
  department: "ALL",
  date: new Date().toISOString().slice(0, 10),
};

const filtersSlice = createSlice({
  name: "filters",
  initialState,
  reducers: {
    setSearch(state, action) {
      state.search = action.payload ?? "";
    },
    setDepartment(state, action) {
      state.department = action.payload || "ALL";
    },
    setDate(state, action) {
      state.date = action.payload || "";
    },
    resetFilters() {
      return initialState;
    },
  },
});

export const { setSearch, setDepartment, setDate, resetFilters } =
  filtersSlice.actions;

export default filtersSlice.reducer;
