'use client';

import React from 'react';
import { Award, CheckCircle2, Lock, Printer, ShieldCheck } from 'lucide-react';
import { useI18n } from '@/components/providers/LanguageProvider';

interface CertificateCardProps {
  studentName?: string;
  programTitle?: string;
  certificateId?: string;
  issueDate?: string;
  unlocked?: boolean;
  showPrintAction?: boolean;
  compact?: boolean;
}

/** Authentic-looking deterministic SVG QR verification badge */
function VerificationQrSvg() {
  return (
    <svg
      viewBox="0 0 64 64"
      width="56"
      height="56"
      className="w-12 h-12 sm:w-14 sm:h-14 shrink-0"
      aria-hidden="true"
    >
      <rect width="64" height="64" rx="6" fill="#FFFFFF" />
      {/* 3 finder squares */}
      <rect x="6" y="6" width="16" height="16" rx="2" fill="#0F172A" />
      <rect x="9" y="9" width="10" height="10" rx="1" fill="#FFFFFF" />
      <rect x="12" y="12" width="4" height="4" fill="#0F172A" />

      <rect x="42" y="6" width="16" height="16" rx="2" fill="#0F172A" />
      <rect x="45" y="9" width="10" height="10" rx="1" fill="#FFFFFF" />
      <rect x="48" y="12" width="4" height="4" fill="#0F172A" />

      <rect x="6" y="42" width="16" height="16" rx="2" fill="#0F172A" />
      <rect x="9" y="45" width="10" height="10" rx="1" fill="#FFFFFF" />
      <rect x="12" y="48" width="4" height="4" fill="#0F172A" />

      {/* Deterministic data matrix blocks */}
      <g fill="#0F172A">
        <rect x="26" y="8" width="4" height="4" />
        <rect x="34" y="8" width="4" height="4" />
        <rect x="26" y="14" width="8" height="4" />
        <rect x="30" y="22" width="4" height="8" />
        <rect x="22" y="26" width="4" height="4" />
        <rect x="8" y="26" width="10" height="4" />
        <rect x="12" y="34" width="6" height="4" />
        <rect x="24" y="34" width="8" height="4" />
        <rect x="38" y="26" width="8" height="4" />
        <rect x="48" y="26" width="8" height="4" />
        <rect x="40" y="34" width="6" height="6" />
        <rect x="50" y="34" width="6" height="4" />
        <rect x="26" y="42" width="6" height="4" />
        <rect x="36" y="44" width="8" height="4" />
        <rect x="28" y="50" width="8" height="6" />
        <rect x="42" y="52" width="12" height="4" />
        <rect x="50" y="44" width="6" height="6" />
      </g>
    </svg>
  );
}

/** Gold academic rosette seal */
function GoldSealSvg({ label }: { label: string }) {
  return (
    <div className="relative w-20 h-20 sm:w-24 sm:h-24 flex items-center justify-center shrink-0">
      <svg
        viewBox="0 0 100 100"
        className="w-full h-full drop-shadow-sm"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="sealGold" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F59E0B" />
            <stop offset="50%" stopColor="#D97706" />
            <stop offset="100%" stopColor="#B45309" />
          </linearGradient>
        </defs>
        {/* Ribbon tails */}
        <path d="M36 74 L28 96 L42 88 L48 96 L48 76 Z" fill="#0D9488" />
        <path d="M64 74 L72 96 L58 88 L52 96 L52 76 Z" fill="#1D4ED8" />
        {/* 8-point star outer crest */}
        <rect x="19" y="19" width="62" height="62" rx="10" fill="url(#sealGold)" />
        <rect
          x="19"
          y="19"
          width="62"
          height="62"
          rx="10"
          fill="url(#sealGold)"
          transform="rotate(45 50 50)"
        />
        <circle cx="50" cy="50" r="30" fill="#FFFBEB" stroke="#B45309" strokeWidth="2.5" />
        <circle cx="50" cy="50" r="24" fill="none" stroke="#D97706" strokeWidth="1" strokeDasharray="3 2.5" />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
        <Award className="w-4 h-4 text-amber-700" />
        <span className="text-[6px] font-extrabold tracking-tight uppercase text-amber-900 leading-[1.1] mt-0.5 max-w-[44px]">
          {label}
        </span>
      </div>
    </div>
  );
}

export function CertificateCard({
  studentName,
  programTitle,
  certificateId = 'MA-2026-AR1A-08492',
  issueDate = '19.12.2026',
  unlocked = true,
  showPrintAction = false,
  compact = false,
}: CertificateCardProps) {
  const { t } = useI18n();
  const cert = t.landing.certificate;

  const displayStudent = studentName || cert.docSampleStudent;
  const displayProgram = programTitle || cert.docSampleProgram;

  return (
    <div className="space-y-3">
      {/* Museum-grade Ornamental Certificate Frame */}
      <div
        className={`certificate-paper certificate-printable relative rounded-3xl border-2 shadow-2xl overflow-hidden ${
          compact ? 'p-4 sm:p-6' : 'p-5 sm:p-8'
        }`}
        style={{ borderColor: 'rgba(217, 119, 6, 0.45)' }}
      >
        {/* Inner Decorative Double Frame */}
        <div
          className="rounded-2xl border p-4 sm:p-6 relative"
          style={{ borderColor: 'rgba(37, 99, 235, 0.25)' }}
        >
          {/* Ornamental Corner Accents */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-2 left-2 w-5 h-5 border-t-2 border-l-2 rounded-tl-md"
            style={{ borderColor: '#D97706' }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-2 right-2 w-5 h-5 border-t-2 border-r-2 rounded-tr-md"
            style={{ borderColor: '#D97706' }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-2 left-2 w-5 h-5 border-b-2 border-l-2 rounded-bl-md"
            style={{ borderColor: '#D97706' }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-2 right-2 w-5 h-5 border-b-2 border-r-2 rounded-br-md"
            style={{ borderColor: '#D97706' }}
          />

          {/* Top Header */}
          <div className="text-center space-y-1.5">
            <div className="inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-[10px] font-bold tracking-widest uppercase"
              style={{
                backgroundColor: 'rgba(37, 99, 235, 0.1)',
                borderColor: 'rgba(37, 99, 235, 0.28)',
                color: 'var(--p-primary-text)',
              }}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{t.common.brand}</span>
            </div>

            <div
              className="arabic-text text-xl sm:text-2xl font-bold pt-1"
              style={{ color: '#D97706', lineHeight: 1.7 }}
            >
              {cert.docArabicHeader}
            </div>

            <div className="text-[11px] sm:text-xs font-extrabold tracking-[0.16em] uppercase opacity-75">
              {cert.docTitle}
            </div>
          </div>

          {/* Recipient & Program */}
          <div className="my-5 sm:my-6 text-center space-y-2">
            <p className="text-[11px] sm:text-xs opacity-70">
              {cert.docCertifiesLine}
            </p>
            <div
              className="text-2xl sm:text-3xl font-bold tracking-tight pb-1.5 inline-block border-b-2 px-4"
              style={{ borderColor: 'rgba(217, 119, 6, 0.45)' }}
            >
              {displayStudent}
            </div>
            <p className="text-[11px] sm:text-xs opacity-75 max-w-md mx-auto pt-1">
              {cert.docCompletedLine}
            </p>
            <div
              className="inline-block rounded-xl px-3.5 py-2 text-xs sm:text-sm font-bold"
              style={{
                backgroundColor: 'rgba(13, 148, 136, 0.12)',
                color: 'var(--p-secondary)',
              }}
            >
              {displayProgram}
            </div>
          </div>

          {/* Bottom Seal, Signatures & QR */}
          <div
            className="pt-4 border-t grid grid-cols-1 sm:grid-cols-3 gap-4 items-center"
            style={{ borderColor: 'rgba(148, 163, 184, 0.3)' }}
          >
            {/* Signatures */}
            <div className="space-y-2 text-center sm:text-start">
              <div>
                <div className="font-serif italic text-sm opacity-85">
                  Dr. Muhsin H.
                </div>
                <div className="text-[10px] opacity-65">{cert.docDeanLabel}</div>
              </div>
              <div>
                <div className="font-serif italic text-xs opacity-80">
                  M. Fatih Demir
                </div>
                <div className="text-[10px] opacity-65">
                  {cert.docInstructorLabel}
                </div>
              </div>
            </div>

            {/* Center Gold Seal */}
            <div className="flex justify-center">
              <GoldSealSvg label={cert.docSealText} />
            </div>

            {/* QR & Verification ID */}
            <div className="flex sm:flex-col items-center justify-center sm:items-end gap-2.5 text-center sm:text-end">
              <div className="p-1 rounded-lg border bg-white shadow-xs" style={{ borderColor: 'rgba(148, 163, 184, 0.35)' }}>
                <VerificationQrSvg />
              </div>
              <div className="space-y-0.5">
                <div className="text-[10px] font-semibold opacity-65">
                  {cert.docVerifyIdLabel}
                </div>
                <div dir="ltr" className="text-[11px] font-mono font-bold">
                  {certificateId}
                </div>
                <div className="text-[10px] opacity-65">
                  {cert.docDateLabel}: {issueDate} · {cert.docQrCaption}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Optional Student Portal Status & Print Action */}
      {showPrintAction && (
        <div
          className="rounded-2xl border p-4 flex flex-wrap items-center justify-between gap-3"
          style={{
            backgroundColor: unlocked
              ? 'var(--p-success-bg)'
              : 'var(--p-surface-alt)',
            borderColor: unlocked
              ? 'var(--p-success-border)'
              : 'var(--p-border)',
          }}
        >
          <div className="flex items-center gap-2 text-xs font-medium">
            {unlocked ? (
              <CheckCircle2
                className="w-4 h-4 shrink-0"
                style={{ color: 'var(--p-success-text)' }}
              />
            ) : (
              <Lock
                className="w-4 h-4 shrink-0"
                style={{ color: 'var(--p-accent)' }}
              />
            )}
            <span
              style={{
                color: unlocked ? 'var(--p-success-text)' : 'var(--p-muted)',
              }}
            >
              {unlocked ? cert.unlockedNote : cert.lockedNote}
            </span>
          </div>

          <button
            type="button"
            disabled={!unlocked}
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed transition"
            style={{ backgroundColor: 'var(--p-primary)' }}
          >
            <Printer className="w-3.5 h-3.5" />
            <span>{cert.printBtn}</span>
          </button>
        </div>
      )}
    </div>
  );
}
