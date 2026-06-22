export interface Project {
  slug: string
  title: string
  description: string
  longDescription: string
  tags: string[]
  githubUrl: string
  image?: string
  featured: boolean
}

export const projects: Project[] = [
  {
    slug: "ai-agent-tauri",
    title: "ai-agent-tauri",
    description:
      "Desktop AI client with chat workspace, history management, and real-time voice interaction.",
    longDescription:
      "Desktop AI client built with Tauri, Rust, and TypeScript featuring an interactive chat workspace, robust chat history management, and real-time voice interaction mode. Interfaces with local LLMs (Hermes via Ollama) and speech synthesis (Fish Audio API). Implements a secure BYOK architecture shifting API costs to end-users.",
    tags: ["Tauri", "Rust", "TypeScript", "Ollama", "AI"],
    githubUrl: "https://github.com/Joshua-Franco/ai-agent-tauri",
    featured: true,
  },
  {
    slug: "videox-pc",
    title: "VideoX — Desktop Video Downloader",
    description:
      "High-performance desktop app for Windows 11 to download YouTube videos seamlessly.",
    longDescription:
      "High-performance desktop application for Windows 11 designed to download YouTube videos seamlessly. Integrates yt-dlp CLI core with a Tauri and Rust backend to handle concurrent video streams and file system operations efficiently. Features a modern frontend with TypeScript, Vite, and Tailwind CSS, including download progress bars and quality selection.",
    tags: ["Tauri", "Rust", "TypeScript", "yt-dlp", "Vite"],
    githubUrl: "https://github.com/Joshua-Franco/VideoX-PC",
    featured: true,
  },
  {
    slug: "kizi-reborn",
    title: "Kizi-reborn",
    description:
      "Modern replica of the iconic Kizi (2016) portal with native Flash emulation.",
    longDescription:
      "Web preservation project that rebuilds the iconic Kizi (2016) layout from scratch. Built with React 19, TypeScript 6, Tailwind CSS v4, and TanStack Router. Includes native Flash emulation via Ruffle WebAssembly for original SWF games. Completely non-commercial open-source project.",
    tags: [
      "React",
      "TypeScript",
      "Tailwind CSS",
      "TanStack",
      "WebAssembly",
    ],
    githubUrl: "https://github.com/Joshua-Franco/Kizi-reborn",
    featured: false,
  },
]
