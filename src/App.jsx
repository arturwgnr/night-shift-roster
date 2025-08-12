import { useState, useEffect } from "react";
import "./index.css";
import Header from "./components/Header";
import Sidebar from "./components/Sidebar";
import MainContent from "./components/MainContent";

function App() {
  const [staffList, setStaffList] = useState([]);
  const [hasLoaded, setHasLoaded] = useState(false);

  useEffect(() => {
    const savedList = localStorage.getItem("staffList");
    if (savedList) {
      setStaffList(JSON.parse(savedList));
    }
    setHasLoaded(true);
  }, []);

  useEffect(() => {
    if (hasLoaded) {
      localStorage.setItem("staffList", JSON.stringify(staffList));
    }
  }, [staffList, hasLoaded]);

  return (
    <>
      <Header />
      <div className="app-container">
        <Sidebar staffList={staffList} setStaffList={setStaffList} />
        <MainContent staffList={staffList} />
      </div>
    </>
  );
}

export default App;
