import { useState, useCallback } from "react"
import { BrowserRouter, Routes, Route } from "react-router-dom"
import MainLayout from "./layouts/MainLayout"
import Home from "./pages/Home"
import Voice from "./pages/Voice"
import Chat from "./pages/Chat"
import Projects from "./pages/Projects"
import ProjectDetail from "./pages/ProjectDetail"
import About from "./pages/About"
import Contact from "./pages/Contact"
import IntroAnimation from "./components/animations/IntroAnimation"

export default function App() {
  const [intro, setIntro] = useState(true)

  const handleIntroComplete = useCallback(() => {
    setIntro(false)
  }, [])

  return (
    <BrowserRouter>
      {intro && <IntroAnimation onComplete={handleIntroComplete} />}
      <Routes>
          <Route path="aiagent" element={<Chat />} />
          <Route path="voice" element={<Voice />} />
          <Route element={<MainLayout />}>
            <Route index element={<Home />} />
            <Route path="projects" element={<Projects />} />
          <Route path="projects/:slug" element={<ProjectDetail />} />
          <Route path="about" element={<About />} />
          <Route path="contact" element={<Contact />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
