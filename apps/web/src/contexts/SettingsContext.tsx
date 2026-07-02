import { createContext, useContext, useState, useCallback, type ReactNode } from 'react'

export interface SettingsState {
  provider: string
  apiKeys: Record<string, string>
}

interface SettingsContextType extends SettingsState {
  setProvider: (provider: string) => void
  setApiKey: (key: string, value: string) => void
  setApiKeys: (keys: Record<string, string>) => void
}

const SettingsContext = createContext<SettingsContextType | null>(null)

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [provider, setProviderState] = useState('ollama')
  const [apiKeys, setApiKeys] = useState<Record<string, string>>({})

  const setProvider = useCallback((p: string) => {
    setProviderState(p)
  }, [])

  const setApiKey = useCallback((key: string, value: string) => {
    setApiKeys((prev) => ({ ...prev, [key]: value }))
  }, [])

  return (
    <SettingsContext.Provider value={{ provider, apiKeys, setProvider, setApiKey, setApiKeys }}>
      {children}
    </SettingsContext.Provider>
  )
}

export function useSettings(): SettingsContextType {
  const ctx = useContext(SettingsContext)
  if (!ctx) throw new Error('useSettings must be used within SettingsProvider')
  return ctx
}
