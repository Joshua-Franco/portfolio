import { useState, useRef, useEffect } from 'react'
import gsap from 'gsap'

interface SearchModalProps {
  open: boolean
  onClose: () => void
  chats: { id: string; title: string }[]
  onSelectChat: (e: React.MouseEvent, title: string | null, id: string | null) => void
}

export function SearchModal({ open, onClose, chats, onSelectChat }: SearchModalProps) {
  const [query, setQuery] = useState('')
  const modalRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const backdropRef = useRef<HTMLDivElement>(null)

  const filtered = chats.filter((c) =>
    c.title?.toLowerCase().includes(query.toLowerCase())
  )

  useEffect(() => {
    if (open) {
      setQuery('')
      if (backdropRef.current) {
        gsap.fromTo(backdropRef.current, { opacity: 0 }, { opacity: 1, duration: 0.2 })
      }
      if (modalRef.current) {
        gsap.fromTo(
          modalRef.current,
          { opacity: 0, scale: 0.95, y: -20 },
          { opacity: 1, scale: 1, y: 0, duration: 0.3, ease: 'power3.out' }
        )
      }
      setTimeout(() => inputRef.current?.focus(), 100)
    }
  }, [open])

  const handleClose = () => {
    if (backdropRef.current) {
      gsap.to(backdropRef.current, { opacity: 0, duration: 0.15 })
    }
    if (modalRef.current) {
      gsap.to(modalRef.current, {
        opacity: 0,
        scale: 0.98,
        y: -10,
        duration: 0.2,
        ease: 'power2.in',
        onComplete: onClose,
      })
    } else {
      onClose()
    }
  }

  const handleSelect = (e: React.MouseEvent, title: string | null, id: string | null) => {
    onSelectChat(e, title, id)
    handleClose()
  }

  if (!open) return null

  return (
    <div
      ref={backdropRef}
      className="fixed inset-0 z-[100] flex items-start justify-center pt-[15vh]"
      onClick={handleClose}
    >
      <div
        ref={modalRef}
        className="w-[600px] max-w-[90vw] bg-[#212121] rounded-2xl border border-[#484848]/30 shadow-[0_20px_50px_rgba(0,0,0,0.5)] overflow-hidden font-['Inter'] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header with search input */}
        <div className="flex items-center justify-between px-4 py-4 border-b border-[#484848]/20">
          <div className="flex items-center flex-1 gap-3">
            <span className="material-symbols-outlined text-[20px] text-[#ababab]">search</span>
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') handleClose()
              }}
              placeholder="Search chats..."
              className="bg-transparent border-none outline-none text-[#e5e5e5] placeholder-[#ababab] w-full text-[15px]"
            />
          </div>
          <button
            onClick={handleClose}
            className="text-[#ababab] hover:text-white p-1 rounded-md hover:bg-white/10 transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {/* Chat list */}
        <div className="p-2 overflow-y-auto max-h-[350px] custom-scrollbar">
          <button
            onClick={(e) => handleSelect(e, null, null)}
            className="w-full flex items-center gap-3 px-3 py-3 mb-4 bg-[#323232] hover:bg-[#3f3f3f] rounded-xl text-white transition-colors text-[14px]"
          >
            <span className="material-symbols-outlined text-[18px]">edit_square</span>
            New chat
          </button>

          {filtered.length > 0 ? (
            <div className="mb-2">
              <h3 className="text-[11px] font-semibold text-[#ababab] px-3 mb-2">Chats</h3>
              {filtered.map((chat) => (
                <button
                  key={chat.id}
                  onClick={(e) => handleSelect(e, chat.title, chat.id)}
                  className="w-full flex items-center gap-3 px-3 py-2.5 text-[#e5e5e5] hover:bg-[#2a2a2a] rounded-lg transition-colors text-[14px] text-left"
                >
                  <span className="material-symbols-outlined text-[18px] text-[#ababab]">chat_bubble</span>
                  <span className="truncate">{chat.title || 'New Chat'}</span>
                </button>
              ))}
            </div>
          ) : query ? (
            <div className="flex flex-col items-center justify-center py-8 text-[#ababab] text-[14px]">
              <span className="material-symbols-outlined text-[32px] mb-2">search_off</span>
              No chats found
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-8 text-[#ababab] text-[14px]">
              <span className="material-symbols-outlined text-[32px] mb-2">chat_bubble_outline</span>
              No chats yet
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
