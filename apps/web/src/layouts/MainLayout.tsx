import { Outlet } from "react-router-dom"
import Navbar from "./Navbar"
import Footer from "./Footer"
import { useSmoothScroll } from "../hooks/useSmoothScroll"

export default function MainLayout() {
  useSmoothScroll()

  return (
    <>
      <Navbar />
      <div id="smooth-wrapper">
        <div id="smooth-content">
          <div className="pt-16">
            <Outlet />
          </div>
          <Footer />
        </div>
      </div>
    </>
  )
}
