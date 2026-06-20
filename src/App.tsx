import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Home from "@/pages/Home";
import { ChapterSelect, LevelGrid } from "@/levels";
import { GamePage } from "@/game";
import { EditorPage } from "@/editor";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        
        <Route path="/chapter/:chapterId" element={<LevelGrid />} />
        
        <Route path="/chapters" element={<ChapterSelect />} />
        
        <Route path="/play/:levelId" element={<GamePage />} />
        
        <Route path="/editor" element={<EditorPage />} />
        
        <Route path="/play/custom" element={<GamePage />} />
        
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}
