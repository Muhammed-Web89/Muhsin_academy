'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Send, X } from 'lucide-react';
import { useI18n } from '@/components/providers/LanguageProvider';
import { ClassroomChatMessage } from './livekit-types';

interface ChatPanelProps {
  messages: ClassroomChatMessage[];
  onSendMessage: (text: string) => Promise<void>;
  onClose: () => void;
}

function formatMessageTime(isoDate: string, locale: string): string {
  try {
    return new Intl.DateTimeFormat(locale, {
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(isoDate));
  } catch {
    return '';
  }
}

export function ChatPanel({ messages, onSendMessage, onClose }: ChatPanelProps) {
  const { locale, t } = useI18n();
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const listEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;

    try {
      setSending(true);
      await onSendMessage(text);
      setDraft('');
    } finally {
      setSending(false);
    }
  };

  return (
    <aside
      className="w-full sm:w-80 shrink-0 border-l flex flex-col h-full theme-transition"
      style={{
        backgroundColor: 'var(--p-surface)',
        borderColor: 'var(--p-border)',
        color: 'var(--p-text)',
      }}
    >
      <div
        className="h-14 px-4 border-b flex items-center justify-between"
        style={{ borderColor: 'var(--p-border)' }}
      >
        <h2 className="text-sm font-semibold">{t.classroom.chatTitle}</h2>
        <button
          type="button"
          onClick={onClose}
          aria-label={t.common.close}
          className="p-1.5 rounded-lg cursor-pointer"
          style={{ color: 'var(--p-muted)' }}
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
        {messages.length === 0 ? (
          <div
            className="text-center text-xs py-8 px-3"
            style={{ color: 'var(--p-muted)' }}
          >
            {t.classroom.chatEmpty}
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className="rounded-xl border px-3 py-2 space-y-1"
              style={{
                backgroundColor: 'var(--p-surface-alt)',
                borderColor: 'var(--p-border)',
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className="text-xs font-semibold truncate"
                  style={{ color: 'var(--p-primary-text)' }}
                >
                  {msg.senderName || t.classroom.roleStudent}
                </span>
                <span className="text-[10px]" style={{ color: 'var(--p-muted)' }}>
                  {formatMessageTime(msg.time, locale)}
                </span>
              </div>
              <p className="text-xs leading-relaxed break-words">
                {msg.message}
              </p>
            </div>
          ))
        )}
        <div ref={listEndRef} />
      </div>

      <form
        onSubmit={handleSend}
        className="p-3 border-t flex gap-2"
        style={{ borderColor: 'var(--p-border)' }}
      >
        <input
          id="classroom-chat-input"
          name="chatMessage"
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={t.classroom.chatPlaceholder}
          aria-label={t.classroom.chatPlaceholder}
          className="flex-1 min-w-0 rounded-xl border px-3 py-2 text-xs focus:outline-none"
          style={{
            backgroundColor: 'var(--p-surface-alt)',
            borderColor: 'var(--p-border)',
            color: 'var(--p-text)',
          }}
        />
        <button
          type="submit"
          disabled={sending || !draft.trim()}
          aria-label={t.classroom.chatSendBtn}
          className="px-3.5 py-2 rounded-xl text-xs font-semibold text-white disabled:opacity-50 cursor-pointer shrink-0 inline-flex items-center justify-center"
          style={{ backgroundColor: 'var(--p-primary)' }}
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </aside>
  );
}
