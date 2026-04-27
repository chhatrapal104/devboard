import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Navbar } from "@/shared/components/Navbar";
import { HomePage } from "@/pages/HomePage";
import { KanbanPage } from "@/pages/KanbanPage";
import { GitHubPage } from "@/pages/GitHubPage";
import { useThemeStore } from "@/features/github/store/themeStore";
import { useEffect } from "react";

export default function App() {
  const { isDark } = useThemeStore();

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
  }, [isDark]);

  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/kanban" element={<KanbanPage />} />
            <Route path="/github" element={<GitHubPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
