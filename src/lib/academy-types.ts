export type UserRole = 'student' | 'teacher' | 'admin';
export type PaymentStatus = 'paid' | 'unpaid' | 'overdue';
export type PlanId = 'recorded' | 'full';
export type StudentVisibility = 'all' | 'teacher_only';

export interface PlanInfo {
  id: PlanId;
  name: string;
  priceTry: number;
  includesLive: boolean;
  description: string;
}

export interface SafeUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  level: string;
  paymentStatus: PaymentStatus;
  planId: PlanId | null;
  paidUntil: string | null;
  createdAt: string;
}

export interface DialogueLine {
  speaker: string;
  ar: string;
  tr: string;
}

export interface QuizQuestion {
  q: string;
  options: string[];
  correctIndex: number;
}

export interface LessonRecord {
  id: string;
  category: 'arabic' | 'islamic';
  navTitle: string;
  navArabic?: string;
  badge: string;
  title: string;
  arabicTitle: string;
  subtitle: string;
  videoUrl: string;
  durationLabel: string;
  requiresPreviousLessonId?: string;
  dialogues?: DialogueLine[];
  summary?: string;
  notesText: string;
  quiz: QuizQuestion;
}

export interface StudentLessonView extends LessonRecord {
  computedStatus: 'completed' | 'locked' | 'available';
  lastVideoSecond: number;
  quizPassed: boolean;
}

export interface ProgressRecord {
  userId: string;
  lessonId: string;
  lastVideoSecond: number;
  completed: boolean;
  quizPassed: boolean;
  updatedAt: string;
}

export interface LiveSessionRecord {
  id: string;
  title: string;
  teacherId: string;
  teacherName: string;
  scheduledAt: string;
  status: 'scheduled' | 'live' | 'ended';
  roomId: string;
  roomMode: 'token' | 'code';
  studentVisibility: StudentVisibility;
}

export interface HomeworkRecord {
  id: string;
  studentId: string;
  studentName: string;
  lessonId: string;
  lessonTitle: string;
  submissionText: string;
  submittedAt: string;
  status: 'pending' | 'graded';
  grade: number | null;
  feedback: string | null;
}

export interface AttendanceRecord {
  sessionId: string;
  studentId: string;
  status: 'present' | 'absent' | 'excused';
  markedAt: string;
}

export interface PaymentRequestRecord {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  planId: PlanId;
  amountTry: number;
  method: 'bank_transfer' | 'card_sandbox';
  referenceNote: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  reviewedAt: string | null;
}

export const PLANS: Record<PlanId, PlanInfo> = {
  recorded: {
    id: 'recorded',
    name: 'Kayıtlı Ders Paketi',
    priceTry: 1250,
    includesLive: false,
    description:
      'Tüm önceden kayıtlı Arapça ve İslami Bilimler dersleri, PDF notları ve alıştırmalar.',
  },
  full: {
    id: 'full',
    name: 'Tam Akademi (Canlı + Kayıtlı)',
    priceTry: 2500,
    includesLive: true,
    description:
      'Canlı 100ms sınıflar + tüm kayıtlı dersler + birebir öğretmen ödev takibi.',
  },
};

/** Strips Arabic diacritics (harekeler) while preserving base letters. */
export function stripHareke(text: string): string {
  return text.replace(/[\u064B-\u065F\u0670]/g, '');
}
