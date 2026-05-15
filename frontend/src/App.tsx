import { useState, useCallback } from "react";
import HomePage from "./pages/HomePage";
import UploadPage from "./pages/UploadPage";

type Page = "home" | "upload";

function App() {
  const [currentPage, setCurrentPage] = useState<Page>("home");
  const [refreshKey, setRefreshKey] = useState(0);

  const handleNavigate = useCallback((page: string) => {
    setCurrentPage(page as Page);
  }, []);

  const handleUploaded = useCallback(() => {
    setRefreshKey((prev) => prev + 1);
  }, []);

  return (
    <>
      {currentPage === "home" && (
        <HomePage key={refreshKey} onNavigate={handleNavigate} />
      )}
      {currentPage === "upload" && (
        <UploadPage onNavigate={handleNavigate} onUploaded={handleUploaded} />
      )}
    </>
  );
}

export default App;
