import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { useChat } from '../hooks/useChat'
import {
  Conversation,
  ConversationContent,
  ConversationEmptyState,
} from '../components/ai-elements/conversation'
import {
  Message,
  MessageContent,
  MessageResponse,
} from '../components/ai-elements/message'
import { Reasoning, ReasoningContent } from '../components/ai-elements/reasoning'
import { Tool, ToolHeader } from '../components/ai-elements/tool'
import {
  ModelSelector,
  ModelSelectorTrigger,
  ModelSelectorContent,
  ModelSelectorInput,
  ModelSelectorList,
  ModelSelectorGroup,
  ModelSelectorItem,
  ModelSelectorEmpty,
} from '../components/ai-elements/model-selector'
import {
  Attachments,
  Attachment,
  AttachmentPreview,
  AttachmentRemove,
} from '../components/ai-elements/attachments'
import type { Message as MessageType, ToolCall } from '../types/chat'
import { SearchModal } from '../components/SearchModal'
import { SettingsProvider, useSettings } from '../contexts/SettingsContext'
import { SettingsModal } from '../components/SettingsModal'

const attachmentData = (file: File, id: string) => ({
  id,
  type: 'file' as const,
  filename: file.name,
  mediaType: file.type,
  url: URL.createObjectURL(file),
})

function renderContent(msg: MessageType) {
  if (msg.role === 'user') {
    return (
      <MessageContent>
        <p className="text-sm">{msg.content}</p>
      </MessageContent>
    )
  }

  return (
    <MessageContent>
      {msg.thought && (
        <Reasoning defaultOpen={false}>
          <ReasoningContent>{msg.thought}</ReasoningContent>
        </Reasoning>
      )}
      {msg.content && <MessageResponse>{msg.content}</MessageResponse>}
      {msg.tools?.map((tool: ToolCall, i: number) => (
        <Tool key={tool.id || i}>
          <ToolHeader
            title={tool.name}
            type="tool-invocation"
            state={tool.status === 'Completed' ? 'output-available' : 'input-streaming'}
          />
        </Tool>
      ))}
    </MessageContent>
  )
}

function Lightbox({ url, onClose }: { url: string; onClose: () => void }) {
  return (
    <div
      className="fixed inset-0 z-[9999] bg-black/90 flex items-start justify-center overflow-y-auto cursor-zoom-out py-8"
      onClick={onClose}
    >
      <img
        src={url}
        className="max-w-[95vw] h-auto rounded-lg shadow-2xl cursor-default"
        onClick={(e) => e.stopPropagation()}
        alt="Full size"
      />
    </div>
  )
}

function DeleteDialog({ open, onCancel, onConfirm }: { open: boolean; onCancel: () => void; onConfirm: () => void }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60" onClick={onCancel}>
      <div className="bg-[#212121] border border-[#484848]/30 rounded-2xl p-6 shadow-2xl max-w-sm w-full mx-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-3 mb-4">
          <span className="material-symbols-outlined text-red-400 text-2xl">delete</span>
          <h3 className="text-lg font-semibold text-white">Delete chat</h3>
        </div>
        <p className="text-sm text-[#ababab] mb-6">Are you sure you want to delete this chat? This action cannot be undone.</p>
        <div className="flex justify-end gap-3">
          <button onClick={onCancel} className="px-4 py-2 rounded-xl text-sm text-[#ababab] hover:text-white hover:bg-[#2a2a2a] transition-colors">Cancel</button>
          <button onClick={onConfirm} className="px-4 py-2 rounded-xl text-sm bg-red-500 text-white hover:bg-red-600 transition-colors">Delete</button>
        </div>
      </div>
    </div>
  )
}

export default function Chat() {
  return (
    <SettingsProvider>
      <ChatInner />
    </SettingsProvider>
  )
}

function ChatInner() {
  const navigate = useNavigate()
  const { provider, apiKeys } = useSettings()
  const chat = useChat(provider, apiKeys)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputContainerRef = useRef<HTMLDivElement>(null)
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [isFullScreen, setIsFullScreen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null)
  const [renameTarget, setRenameTarget] = useState<string | null>(null)
  const [renameValue, setRenameValue] = useState('')
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null)
  const [fileInputKey, setFileInputKey] = useState(0)
  const isInputLarge = chat.input.split('\n').length >= 3 || chat.input.length > 100

  useEffect(() => {
    if (!isInputLarge && isFullScreen) {
      setIsFullScreen(false)
    }
  }, [isInputLarge, isFullScreen])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setSearchOpen(true)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  useGSAP(() => {
    if (!inputContainerRef.current || !chat.textareaRef.current) return
    if (isFullScreen) {
      gsap.to(inputContainerRef.current, {
        width: '95vw',
        maxWidth: '1200px',
        bottom: '5vh',
        duration: 0.6,
        ease: 'expo.out',
      })
      gsap.to(chat.textareaRef.current, {
        height: '70vh',
        maxHeight: '80vh',
        duration: 0.6,
        ease: 'expo.out',
      })
    } else {
      gsap.to(inputContainerRef.current, {
        width: '100%',
        maxWidth: '768px',
        bottom: '2.5rem',
        duration: 0.6,
        ease: 'expo.out',
        onComplete: () => {
          gsap.set(inputContainerRef.current, { clearProps: 'width,maxWidth,bottom' })
        },
      })
      const startHeight = chat.textareaRef.current.style.height || `${chat.textareaRef.current.clientHeight}px`
      gsap.set(chat.textareaRef.current, { clearProps: 'height,maxHeight' })
      const targetHeight = chat.textareaRef.current.clientHeight
      gsap.set(chat.textareaRef.current, { height: startHeight, maxHeight: '80vh' })
      gsap.to(chat.textareaRef.current, {
        height: targetHeight,
        maxHeight: '40vh',
        duration: 0.6,
        ease: 'expo.out',
        onComplete: () => {
          gsap.set(chat.textareaRef.current, { clearProps: 'height,maxHeight' })
        },
      })
    }
  }, [isFullScreen])

  return (
    <div className="h-screen flex bg-[#000000] text-[#e5e5e5] font-['Inter'] antialiased">
      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? 'w-72 ml-0' : 'w-72 -ml-72'
        } transition-all duration-300 flex flex-col bg-[#131313] border-r border-[#484848]/20 shrink-0 overflow-hidden`}
      >
        <div className="p-4">
          <button
            onClick={(e) => chat.handleLoadChat(e, null, null)}
            className="w-full py-3 bg-[#e5e5e5] text-black font-bold rounded-full hover:bg-white active:scale-[0.98] transition-all flex items-center justify-center gap-2 text-sm shadow-sm"
          >
            <span className="material-symbols-outlined text-sm">add</span>
            New Chat
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-2 space-y-1 custom-scrollbar">
          {chat.chats.map((c) => (
            <div key={c.id} className="group relative">
              {renameTarget === c.id ? (
                <div className="px-3 py-2.5">
                  <input
                    value={renameValue}
                    onChange={(e) => setRenameValue(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && renameValue.trim()) {
                        chat.setChats((prev: { id: string; title: string }[]) =>
                          prev.map((x) => (x.id === c.id ? { ...x, title: renameValue.trim() } : x))
                        )
                        setRenameTarget(null)
                      }
                      if (e.key === 'Escape') setRenameTarget(null)
                    }}
                    className="w-full bg-[#1f1f1f] text-white text-sm outline-none border border-[#484848]/50 rounded-lg px-2 py-1"
                    autoFocus
                  />
                </div>
              ) : (
                <div
                  onClick={(e) => chat.handleLoadChat(e, c.title, c.id)}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-xl cursor-pointer text-sm transition-colors ${
                    chat.sessionId === c.id
                      ? 'bg-[#1f1f1f] text-white'
                      : 'text-[#ababab] hover:bg-[#191919] hover:text-white'
                  }`}
                >
                  <span className="truncate flex-1">{c.title || 'New Chat'}</span>
                  <div className="hidden group-hover:flex items-center gap-0.5 shrink-0 ml-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        setRenameTarget(c.id)
                        setRenameValue(c.title || '')
                      }}
                      className="p-1 rounded-lg hover:bg-[#2a2a2a] text-[#ababab] hover:text-white transition-colors"
                      title="Rename"
                    >
                      <span className="material-symbols-outlined text-[16px]">edit</span>
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        setDeleteTarget(c.id)
                      }}
                      className="p-1 rounded-lg hover:bg-[#2a2a2a] text-[#ababab] hover:text-red-400 transition-colors"
                      title="Delete"
                    >
                      <span className="material-symbols-outlined text-[16px]">delete</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </nav>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 monolith-gradient">
        {/* Header */}
        <header className="flex items-center justify-between px-8 h-16 bg-[#0e0e0e] border-b border-[#484848]/20 shrink-0 z-50 relative">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="text-[#c6c6c7] hover:text-white transition-colors p-1 rounded-xl hover:bg-white/5"
              title="Toggle sidebar"
            >
              <span className="material-symbols-outlined text-2xl">menu</span>
            </button>
            <span className="text-xl font-bold tracking-tighter text-white">Nermutrux</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSearchOpen(true)}
              className="text-[#c6c6c7] hover:text-[#FFFFFF] transition-all duration-300 hover:scale-110 active:scale-95 flex items-center justify-center p-2 rounded-full hover:bg-white/5"
              title="Search chats"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 50 50" fill="currentColor">
                <path d="M 21 3 C 11.601563 3 4 10.601563 4 20 C 4 29.398438 11.601563 37 21 37 C 24.355469 37 27.460938 36.015625 30.09375 34.34375 L 42.375 46.625 L 46.625 42.375 L 34.5 30.28125 C 36.679688 27.421875 38 23.878906 38 20 C 38 10.601563 30.398438 3 21 3 Z M 21 7 C 28.199219 7 34 12.800781 34 20 C 34 27.199219 28.199219 33 21 33 C 13.800781 33 8 27.199219 8 20 C 8 12.800781 13.800781 7 21 7 Z" />
              </svg>
            </button>
            <button
              onClick={() => setSettingsOpen(true)}
              className="text-[#c6c6c7] hover:text-white transition-all duration-300 hover:scale-110 active:scale-95 flex items-center justify-center p-2 rounded-full hover:bg-white/5"
              title="Settings"
            >
              <span className="material-symbols-outlined text-[22px]">settings</span>
            </button>
            <ModelSelector>
            <ModelSelectorTrigger asChild>
              <button className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-[#ababab] hover:bg-[#191919] hover:text-white transition-colors">
                <span className="material-symbols-outlined text-lg">smart_toy</span>
                <span>{chat.selectedModel}</span>
                <span className="material-symbols-outlined text-lg">expand_more</span>
              </button>
            </ModelSelectorTrigger>
            <ModelSelectorContent>
              <ModelSelectorInput placeholder="Search models..." />
              <ModelSelectorList>
                <ModelSelectorEmpty>No models found.</ModelSelectorEmpty>
                <ModelSelectorGroup>
                  {chat.modelsList.map((model) => (
                    <ModelSelectorItem
                      key={model.id}
                      onSelect={() => {
                        chat.setSelectedModel(model.name)
                        chat.setIsModelDropdownOpen(false)
                      }}
                    >
                      <span className="material-symbols-outlined text-[#ababab] text-lg">{model.icon}</span>
                      <div className="flex flex-col ml-3">
                        <span className="text-sm font-medium">{model.name}</span>
                        <span className="text-xs text-[#ababab]">{model.desc}</span>
                      </div>
                      {chat.selectedModel === model.name && (
                        <span className="material-symbols-outlined text-sm text-white ml-auto">check</span>
                      )}
                    </ModelSelectorItem>
                  ))}
                </ModelSelectorGroup>
              </ModelSelectorList>
            </ModelSelectorContent>
          </ModelSelector>
          </div>
        </header>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto">
          <Conversation>
            <ConversationContent className="px-4 py-8">
              {chat.messages.length === 0 ? (
              <ConversationEmptyState>
                <div className="flex flex-col items-center justify-center gap-4 py-20">
                  <h2 className="text-3xl font-bold text-white">What will we build today?</h2>
                  <p className="text-lg text-[#ababab]">Ask me anything to get started.</p>
                </div>
              </ConversationEmptyState>
              ) : (
                <div className="max-w-3xl mx-auto w-full flex flex-col gap-6 pb-32">
                  {chat.messages.map((msg, i) => (
                    <Message key={i} from={msg.role as 'user' | 'assistant'}>
                      {renderContent(msg)}
                    </Message>
                  ))}
                </div>
              )}
              <div ref={messagesEndRef} />
            </ConversationContent>
          </Conversation>
        </div>

        {/* Input */}
        <div
          ref={inputContainerRef}
          className="p-4 bg-transparent"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault()
              chat.sendMessage()
            }}
            className="max-w-3xl mx-auto"
          >
            <div className="relative bg-[#212121]/90 backdrop-blur-2xl rounded-[24px] border border-[#484848]/20 p-2 shadow-2xl shadow-black/50 transition-all duration-300">
              <div className="relative">
                {isInputLarge && (
                  <button
                    type="button"
                    onClick={() => setIsFullScreen(!isFullScreen)}
                    className="absolute top-2 right-4 p-1 rounded-lg transition-all duration-300 hover:scale-110 active:scale-95 z-[60] flex items-center justify-center bg-transparent text-[#ababab] hover:text-white"
                    title={isFullScreen ? 'Salir de pantalla completa' : 'Pantalla completa'}
                  >
                    <span className="material-symbols-outlined text-[18px]">
                      {isFullScreen ? 'close_fullscreen' : 'fullscreen'}
                    </span>
                  </button>
                )}
                {chat.attachedFiles.length > 0 && (
                  <div className="px-3 pt-3 pb-1">
                    <Attachments variant="list">
                      {chat.attachedFiles.map((file, idx) => (
                        <div
                          key={idx}
                          className={file.type.startsWith('image/') ? 'cursor-pointer' : ''}
                          onClick={() => {
                            if (file.type.startsWith('image/')) {
                              setLightboxUrl(attachmentData(file, String(idx)).url)
                            }
                          }}
                        >
                          <Attachment
                            data={attachmentData(file, String(idx))}
                            onRemove={() => chat.removeFile(idx)}
                            className="border-0"
                          >
                            <AttachmentPreview />
                            <AttachmentRemove className="rounded-full bg-white text-black hover:bg-gray-200 size-8 [&>svg]:size-4" />
                          </Attachment>
                        </div>
                      ))}
                    </Attachments>
                  </div>
                )}
                <textarea
                  ref={chat.textareaRef}
                  value={chat.input}
                  onChange={(e) => chat.setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault()
                      chat.sendMessage()
                    }
                  }}
                  placeholder="Type a message..."
                  disabled={chat.isLoading}
                  className="w-full bg-transparent border-none focus:ring-0 text-[#e5e5e5] placeholder:text-[#ababab] pl-3 pr-12 pt-3 pb-2 outline-none field-sizing-content resize-none max-h-[40vh] overflow-y-auto"
                  rows={1}
                />
              </div>
              <div className="flex items-center justify-between px-2 pb-1">
                <div className="flex items-center gap-1">
                  <input
                    key={fileInputKey}
                    type="file"
                    ref={chat.fileInputRef}
                    className="hidden"
                    multiple
                    onChange={(e) => {
                      chat.handleFileChange(e)
                      setFileInputKey((k) => k + 1)
                    }}
                    accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg,.gif"
                  />
                  <button
                    type="button"
                    onClick={chat.handleAddFileClick}
                    className="p-2 text-[#ababab] hover:text-white transition-all duration-300 hover:scale-110 active:scale-95 rounded-full flex items-center justify-center"
                    title="Attach files"
                  >
                    <span className="material-symbols-outlined text-xl">add</span>
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => navigate('/voice')}
                    className="p-2 text-[#ababab] hover:text-white transition-all duration-300 hover:scale-110 active:scale-95 rounded-full flex items-center justify-center"
                    title="Voice mode"
                  >
                    <span className="material-symbols-outlined text-xl">mic</span>
                  </button>
                  <button
                    type={chat.isLoading ? 'button' : 'submit'}
                    onClick={chat.isLoading ? chat.stopStreaming : undefined}
                    disabled={!chat.isLoading && !chat.input.trim() && chat.attachedFiles.length === 0}
                    className="bg-white text-black w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110 active:scale-95 disabled:opacity-40 disabled:hover:scale-100"
                  >
                    {chat.isLoading ? (
                      <span className="material-symbols-outlined text-xl text-black">stop</span>
                    ) : (
                      <span className="material-symbols-outlined text-xl font-bold">arrow_upward</span>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>

      {/* Delete confirmation dialog */}
      <DeleteDialog
        open={!!deleteTarget}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            chat.setChats((prev: { id: string; title: string }[]) => prev.filter((x) => x.id !== deleteTarget))
            if (chat.sessionId === deleteTarget) {
              chat.setMessages([])
              chat.setSessionId(null)
            }
            setDeleteTarget(null)
          }
        }}
      />

      {lightboxUrl && (
        <Lightbox url={lightboxUrl} onClose={() => setLightboxUrl(null)} />
      )}

      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        chats={chat.chats}
        onSelectChat={(e, title, id) => chat.handleLoadChat(e, title, id)}
      />

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
      />
    </div>
  )
}
