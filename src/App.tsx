import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { HomePage } from './components/HomePage'
import { LessonPage } from './components/LessonPage'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/lesson/:slug" element={<LessonPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
