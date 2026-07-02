import { useState, useRef, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import gsap from 'gsap';
import type { Message, ToolCall, APIModel } from '../types/chat';

const API_BASE = 'http://127.0.0.1:8000';

export const useChat = (provider?: string, apiKeys?: Record<string, string>) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [attachedFiles, setAttachedFiles] = useState<File[]>([]);
  const [selectedModel, setSelectedModel] = useState('Modelos');
  const [isModelDropdownOpen, setIsModelDropdownOpen] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);

  const [chats, setChats] = useState<{ id: string; title: string }[]>([]);
  const [streamingTitleId, setStreamingTitleId] = useState<string | null>(null);
  const [isTemporaryChat, setIsTemporaryChat] = useState(false);
  const [editingChatId, setEditingChatId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState<string>('');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const socketRef = useRef<WebSocket | null>(null);
  const providerRef = useRef(provider || 'ollama');
  const apiKeysRef = useRef(apiKeys || {});
  providerRef.current = provider || 'ollama';
  apiKeysRef.current = apiKeys || {};

  const { data: modelsList = [], refetch: refetchModels } = useQuery<APIModel[]>({
    queryKey: ['models'],
    queryFn: () => axios.get(`${API_BASE}/api/models`).then((res) => res.data),
    staleTime: 5 * 60 * 1000,
  });

  useEffect(() => {
    if (modelsList.length > 0 && selectedModel === 'Modelos') {
      setSelectedModel(modelsList[0].name);
    }
  }, [modelsList, selectedModel]);

  const { data: chatHistory } = useQuery<Message[]>({
    queryKey: ['chat', sessionId],
    queryFn: () => axios.get(`${API_BASE}/api/chat/${sessionId}`).then((res) => res.data),
    enabled: !!sessionId && !isLoading,
  });

  useEffect(() => {
    if (!chatHistory || !sessionId) return;
    const parsedData = chatHistory.map((msg: any) => {
      if (msg.role === 'assistant' && msg.content) {
        let displayContent = msg.content;
        let displayThought = '';
        const thinkMatch = displayContent.match(/<think>([\s\S]*?)(?:<\/think>|$)/);
        if (thinkMatch) {
          displayThought = thinkMatch[1].trim();
          displayContent = displayContent.replace(/<think>[\s\S]*?(?:<\/think>|$)/, '').trim();
        }
        return { ...msg, content: displayContent, thought: displayThought, tools: msg.tools || [] };
      }
      return msg;
    });
    setMessages(parsedData);
    setIsLoading(false);
    gsap.fromTo(
      '.main-content-wrapper',
      { opacity: 0, scale: 0.98 },
      { opacity: 1, scale: 1, duration: 0.4, ease: 'power3.out', clearProps: 'all' }
    );
  }, [chatHistory, sessionId]);

  const stopStreaming = () => {
    if (socketRef.current) {
      socketRef.current.close();
      socketRef.current = null;
    }
    setIsLoading(false);
  };

  const handleToggleTemporaryChat = (welcomeContainerRef: React.RefObject<HTMLDivElement | null>) => {
    if (welcomeContainerRef.current) {
      gsap.to(welcomeContainerRef.current, {
        opacity: 0,
        y: 20,
        scale: 0.98,
        duration: 0.25,
        ease: 'power2.in',
        onComplete: () => {
          setIsTemporaryChat(!isTemporaryChat);
          gsap.fromTo(
            welcomeContainerRef.current,
            { opacity: 0, y: -20, scale: 0.98 },
            { opacity: 1, y: 0, scale: 1, duration: 0.4, ease: 'power3.out', clearProps: 'all' }
          );
        },
      });
    } else {
      setIsTemporaryChat(!isTemporaryChat);
    }
  };

  const handleLoadChat = (e: any, title: string | null = null, newSessionId: string | null = null) => {
    if (e && e.preventDefault) e.preventDefault();
    gsap.to('.main-content-wrapper', {
      opacity: 0,
      scale: 0.98,
      duration: 0.25,
      ease: 'power2.in',
      onComplete: () => {
        if (!title || !newSessionId) {
          setMessages([]);
          setSessionId(null);
          gsap.fromTo(
            '.main-content-wrapper',
            { opacity: 0, scale: 0.98 },
            { opacity: 1, scale: 1, duration: 0.4, ease: 'power3.out', clearProps: 'all' }
          );
        } else {
          setSessionId(newSessionId);
          setIsLoading(true);
        }
      },
    });
  };

  const handleAddFileClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setAttachedFiles((prev) => [...prev, ...Array.from(e.target.files!)]);
    }
    e.target.value = '';
  };

  const removeFile = (indexToRemove: number) => {
    setAttachedFiles((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const connectWebSocket = (userMessage: string, currentSessionId: string) => {
    try {
      const selectedModelObj = modelsList.find((m) => m.name === selectedModel);
      const modelId = selectedModelObj ? selectedModelObj.id : 'gemini-3-flash-preview';

      const socket = new WebSocket(`ws://127.0.0.1:8000/ws/chat`);
      socketRef.current = socket;

      socket.onopen = () => {
        socket.send(
          JSON.stringify({
            message: userMessage,
            session_id: currentSessionId,
            model: modelId,
            provider: providerRef.current,
            api_keys: apiKeysRef.current,
          })
        );
      };

      let assistantMessage = '';
      let activeTools: ToolCall[] = [];
      setMessages((prev) => [...prev, { role: 'assistant', content: '', thought: '', tools: [] }]);

      socket.onmessage = (event) => {
        const lines = event.data.split('\n');
        for (const line of lines) {
          if (!line.trim()) continue;
          if (line === '[DONE]') {
            socket.close();
            setIsLoading(false);
            continue;
          }
          try {
            const data = JSON.parse(line);
            if (data.type === 'text') {
              assistantMessage += data.content;
            } else if (data.type === 'tool_start') {
              activeTools.push({ id: data.run_id || Date.now().toString(), name: data.name, status: 'Running' });
            } else if (data.type === 'tool_end') {
              const tool = activeTools.find((t) => t.id === data.run_id || t.name === data.name);
              if (tool) tool.status = 'Completed';
            } else if (data.type === 'error') {
              assistantMessage += `\n[Error: ${data.content}]`;
            }
          } catch (e) {
            assistantMessage += line;
          }
        }

        let displayContent = assistantMessage;
        let displayThought = '';
        const thinkMatch = displayContent.match(/<think>([\s\S]*?)(?:<\/think>|$)/);
        if (thinkMatch) {
          displayThought = thinkMatch[1].trim();
          displayContent = displayContent.replace(/<think>[\s\S]*?(?:<\/think>|$)/, '').trim();
        }

        setMessages((prev) => {
          const newMessages = [...prev];
          const lastIndex = newMessages.length - 1;
          newMessages[lastIndex] = {
            ...newMessages[lastIndex],
            content: displayContent,
            thought: displayThought,
            tools: [...activeTools],
          };
          return newMessages;
        });
      };

      socket.onerror = () => {
        const errorMessage = 'Error: Could not connect to the server via WebSockets.';
        let i = 0;
        let currentText = '';
        const errorInterval = setInterval(() => {
          if (i < errorMessage.length) {
            currentText += errorMessage[i];
            setMessages((prev) => {
              const newMessages = [...prev];
              const lastMsg = newMessages[newMessages.length - 1];
              if (lastMsg.role === 'assistant' && lastMsg.content !== undefined) {
                lastMsg.content = currentText;
              }
              return newMessages;
            });
            i++;
          } else {
            clearInterval(errorInterval);
            setIsLoading(false);
          }
        }, 30);
      };

      socket.onclose = () => {
        setMessages((prev) => {
          const newMessages = [...prev];
          const lastMsg = newMessages[newMessages.length - 1];
          if (lastMsg.role === 'assistant' && !lastMsg.content) {
            lastMsg.content = 'Connection closed unexpectedly.';
          }
          return newMessages;
        });
        setIsLoading(false);
      };
    } catch (error) {
      console.error('Error in chat:', error);
      setMessages((prev) => [...prev, { role: 'assistant', content: 'Error: Could not connect to the server.' }]);
      setIsLoading(false);
    }
  };

  const sendMessage = async () => {
    if (!input.trim() && attachedFiles.length === 0) return;
    if (isLoading) return;

    const userMessage = input.trim();
    setInput('');

    const filesToAttach = attachedFiles.map((file) => ({
      name: file.name,
      url: URL.createObjectURL(file),
      type: file.type,
    }));

    setMessages((prev) => [...prev, { role: 'user', content: userMessage, files: filesToAttach }]);
    setAttachedFiles([]);
    setIsLoading(true);

    let currentSessionId = sessionId;
    if (!currentSessionId) {
      currentSessionId = Date.now().toString();
      setSessionId(currentSessionId);

      setChats((prev) => [{ id: currentSessionId!, title: '' }, ...prev]);
      setStreamingTitleId(currentSessionId);

      const words = userMessage.split(' ').slice(0, 4).join(' ');
      const finalTitle = words + (userMessage.split(' ').length > 4 ? '...' : '');

      let currentTitle = '';
      let i = 0;
      const interval = setInterval(() => {
        if (i < finalTitle.length) {
          currentTitle += finalTitle[i];
          setChats((prev) => prev.map((c) => (c.id === currentSessionId ? { ...c, title: currentTitle } : c)));
          i++;
        } else {
          clearInterval(interval);
          setStreamingTitleId(null);
        }
      }, 50);
    }

    connectWebSocket(userMessage, currentSessionId);
  };

  const handleUpdateMessage = (idx: number, newContent: string) => {
    if (!newContent.trim() || isLoading) return;

    const updatedMessages = messages.slice(0, idx);
    updatedMessages.push({ role: 'user', content: newContent });
    setMessages(updatedMessages);
    setIsLoading(true);

    let currentSessionId = sessionId;
    if (!currentSessionId) {
      currentSessionId = Date.now().toString();
      setSessionId(currentSessionId);
    }

    connectWebSocket(newContent, currentSessionId);
  };

  return {
    messages,
    setMessages,
    input,
    setInput,
    isLoading,
    setIsLoading,
    attachedFiles,
    setAttachedFiles,
    selectedModel,
    setSelectedModel,
    isModelDropdownOpen,
    setIsModelDropdownOpen,
    sessionId,
    setSessionId,
    chats,
    setChats,
    streamingTitleId,
    setStreamingTitleId,
    isTemporaryChat,
    setIsTemporaryChat,
    editingChatId,
    setEditingChatId,
    editingTitle,
    setEditingTitle,
    modelsList,
    refetchModels,
    fileInputRef,
    textareaRef,
    stopStreaming,
    handleToggleTemporaryChat,
    handleLoadChat,
    handleAddFileClick,
    handleFileChange,
    removeFile,
    sendMessage,
    handleUpdateMessage,
  };
};
