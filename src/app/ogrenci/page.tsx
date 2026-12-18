import { Suspense } from 'react';
import { StudentApp } from '@/components/student/StudentApp';

interface StudentRouteProps {
  searchParams: Promise<{ tab?: string }>;
}

async function StudentRouteContent({ searchParams }: StudentRouteProps) {
  const query = await searchParams;
  const initialTab = query.tab === 'register' ? 'register' : 'login';

  return <StudentApp initialTab={initialTab} />;
}

export default function OgrenciPage(props: StudentRouteProps) {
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
      <StudentRouteContent {...props} />
    </Suspense>
  );
}
