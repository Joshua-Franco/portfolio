import { useRef, useEffect } from 'react'
import gsap from 'gsap'
import { useSettings } from '../contexts/SettingsContext'

interface SettingsModalProps {
  open: boolean
  onClose: () => void
}

const PROVIDERS = [
  { id: 'ollama', name: 'Ollama (local)', icon: 'smart_toy', needsKey: false },
  { id: 'cloud', name: 'Cloud APIs', icon: 'cloud', needsKey: true },
  { id: 'hermes', name: 'Hermes Agent', icon: 'psychology', needsKey: false },
  { id: 'openclaw', name: 'OpenClaw', icon: 'hub', needsKey: false },
  { id: 'opencode', name: 'OpenCode', icon: 'code', needsKey: false },
]

const CLOUD_KEYS = [
  { id: 'openai', label: 'OpenAI API Key', placeholder: 'sk-...', icon: 'smart_toy' },
  { id: 'anthropic', label: 'Anthropic API Key', placeholder: 'sk-ant-...', icon: 'smart_toy' },
  { id: 'google', label: 'Google AI (Gemini) API Key', placeholder: 'AIza...', icon: 'smart_toy' },
  { id: 'deepseek', label: 'DeepSeek API Key', placeholder: 'sk-...', icon: 'smart_toy' },
  { id: 'xai', label: 'xAI (Grok) API Key', placeholder: 'xai-...', icon: 'smart_toy' },
  { id: 'openrouter', label: 'OpenRouter API Key', placeholder: 'sk-or-...', icon: 'smart_toy' },
  { id: 'mistral', label: 'Mistral API Key', placeholder: '...', icon: 'smart_toy' },
  { id: 'groq', label: 'Groq API Key', placeholder: 'gsk_...', icon: 'smart_toy' },
  { id: 'together', label: 'Together AI API Key', placeholder: '...', icon: 'smart_toy' },
]

export function SettingsModal({ open, onClose }: SettingsModalProps) {
  const { provider, apiKeys, setProvider, setApiKey } = useSettings()
  const modalRef = useRef<HTMLDivElement>(null)
  const backdropRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (open) {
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

  if (!open) return null

  return (
    <div
      ref={backdropRef}
      className="fixed inset-0 z-[100] flex items-start justify-center pt-[8vh]"
      onClick={handleClose}
    >
      <div
        ref={modalRef}
        className="w-[620px] max-w-[92vw] bg-[#212121] rounded-2xl border border-[#484848]/30 shadow-[0_20px_50px_rgba(0,0,0,0.5)] overflow-hidden font-['Inter'] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-4 border-b border-[#484848]/20">
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-[20px] text-[#ababab]">settings</span>
            <span className="text-white text-[15px] font-medium">Settings</span>
          </div>
          <button
            onClick={handleClose}
            className="text-[#ababab] hover:text-white p-1 rounded-md hover:bg-white/10 transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {/* Content */}
        <div className="p-4 overflow-y-auto max-h-[60vh] custom-scrollbar">
          {/* Provider selection */}
          <h3 className="text-[11px] font-semibold text-[#ababab] px-1 mb-3 uppercase tracking-wider">AI Provider</h3>
          <div className="space-y-1 mb-6">
            {PROVIDERS.map((p) => (
              <button
                key={p.id}
                onClick={() => setProvider(p.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors text-[14px] text-left ${
                  provider === p.id
                    ? 'bg-[#323232] text-white'
                    : 'text-[#ababab] hover:bg-[#2a2a2a] hover:text-white'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">{p.icon}</span>
                <span className="flex-1">{p.name}</span>
                {provider === p.id && (
                  <span className="material-symbols-outlined text-[16px] text-white">check</span>
                )}
              </button>
            ))}
          </div>

          {/* API Keys (always shown when cloud or agent providers selected) */}
          {(provider === 'cloud' || provider === 'hermes' || provider === 'openclaw' || provider === 'opencode') && (
            <>
              <h3 className="text-[11px] font-semibold text-[#ababab] px-1 mb-3 uppercase tracking-wider">
                Cloud API Keys <span className="text-[#ababab] font-normal normal-case">(fill what you use)</span>
              </h3>
              <div className="space-y-3">
                {CLOUD_KEYS.map((keyField) => (
                  <div key={keyField.id}>
                    <label className="block text-[13px] text-[#ababab] mb-1.5 px-1">
                      {keyField.label}
                    </label>
                    <input
                      type="password"
                      value={apiKeys[keyField.id] || ''}
                      onChange={(e) => setApiKey(keyField.id, e.target.value)}
                      placeholder={keyField.placeholder}
                      className="w-full bg-[#1a1a1a] border border-[#484848]/30 rounded-xl px-3 py-2.5 text-[14px] text-white placeholder-[#ababab] outline-none focus:border-[#484848] transition-colors"
                    />
                  </div>
                ))}
                <p className="text-[12px] text-[#ababab] px-1 mt-2">
                  Keys are sent to our backend and used only for the selected provider.
                </p>
              </div>
            </>
          )}

          {/* Info for Ollama */}
          {provider === 'ollama' && (
            <div className="flex items-start gap-3 px-3 py-3 bg-[#1a1a1a] rounded-xl text-[13px] text-[#ababab]">
              <span className="material-symbols-outlined text-[18px] mt-0.5">info</span>
              <p>
                Using local models via <strong className="text-white">Ollama</strong>. Make sure Ollama is running on port 11434.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
