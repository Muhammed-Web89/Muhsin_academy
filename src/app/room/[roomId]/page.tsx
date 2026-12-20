import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { ClassroomAccessDenied } from '@/components/classroom/ClassroomAccessDenied';
import { ClassroomClient } from '@/components/classroom/ClassroomClient';
import { getSessionUser } from '@/lib/auth';
import { hasLiveAccess, readDb } from '@/lib/db';

interface RoomPageProps {
  params: Promise<{ roomId: string }>;
  searchParams: Promise<{
    mode?: string;
    title?: string;
  }>;
}

async function RoomContent({ params, searchParams }: RoomPageProps) {
  const sessionUser = await getSessionUser();
  if (!sessionUser) {
    redirect('/ogrenci');
  }

  if (sessionUser.role === 'student' && !hasLiveAccess(sessionUser)) {
    return <ClassroomAccessDenied />;
  }

  const { roomId } = await params;
  const query = await searchParams;

  const decodedRoomId = decodeURIComponent(roomId);
  const mode = query.mode === 'code' ? 'code' : 'token';
  const role =
    sessionUser.role === 'teacher' || sessionUser.role === 'admin'
      ? 'teacher'
      : 'student';
  const backHref =
    sessionUser.role === 'teacher'
      ? '/egitmen-portali'
      : sessionUser.role === 'admin'
        ? '/yonetim-merkezi'
        : '/ogrenci';
  const matchedSession = readDb().liveSessions.find(
    (s) => s.roomId === decodedRoomId
  );
  const studentVisibility =
    matchedSession?.studentVisibility === 'teacher_only'
      ? 'teacher_only'
      : 'all';
  const lessonTitle =
    query.title?.trim() || matchedSession?.title || 'Muhsin Academy';

  return (
    <ClassroomClient
      roomId={decodedRoomId}
      initialRole={role}
      mode={mode}
      lessonTitle={lessonTitle}
      studentVisibility={studentVisibility}
      defaultUserName={sessionUser.name}
      backHref={backHref}
    />
  );
}

export default function RoomPage(props: RoomPageProps) {
  return (
    <Suspense
      fallback={
        <div
          className="min-h-screen flex items-center justify-center text-sm"
          style={{ backgroundColor: 'var(--p-bg)', color: 'var(--p-muted)' }}
        >
          Muhsin Academy...
        </div>
      }
    >
      <RoomContent {...props} />
    </Suspense>
  );
}
