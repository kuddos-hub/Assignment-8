import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchInitialStudents } from "./features/students/studentsSlice";

export default function App() {
  const dispatch = useDispatch();
  const students = useSelector((state) => state.students?.list);

  useEffect(() => {
    dispatch(fetchInitialStudents());
  }, [dispatch]);

  return (
    <div style={{ padding: "24px", fontFamily: "sans-serif" }}>
      <h1>Redux Store Test</h1>
      <p>Students count: {students ? students.length : "undefined"}</p>
    </div>
  );
}