import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import ScrollSmoother from 'gsap/ScrollSmoother'
import ScrollToPlugin from 'gsap/ScrollToPlugin'
import ScrambleTextPlugin from 'gsap/ScrambleTextPlugin'
import Draggable from 'gsap/Draggable'
import InertiaPlugin from 'gsap/InertiaPlugin'
import Physics2DPlugin from 'gsap/Physics2DPlugin'
import PhysicsPropsPlugin from 'gsap/PhysicsPropsPlugin'
import SplitText from 'gsap/SplitText'

gsap.registerPlugin(
  ScrollTrigger,
  ScrollSmoother,
  ScrollToPlugin,
  ScrambleTextPlugin,
  Draggable,
  InertiaPlugin,
  Physics2DPlugin,
  PhysicsPropsPlugin,
  SplitText
)

import { AppProvider } from './contexts/AppContext'
import './index.css'
import App from './App.tsx'

const queryClient = new QueryClient()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <AppProvider>
        <App />
      </AppProvider>
    </QueryClientProvider>
  </StrictMode>,
)
