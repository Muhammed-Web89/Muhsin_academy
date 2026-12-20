'use client';

import React, { useMemo } from 'react';
import { ShieldCheck } from 'lucide-react';
import { useI18n } from '@/components/providers/LanguageProvider';
import { ClassroomPeer } from './livekit-types';
import { ScreenShareView } from './ScreenShareView';
import { VideoTile } from './VideoTile';

interface VideoStageProps {
  peers: ClassroomPeer[];
  teacherOnlyMode?: boolean;
}

export function VideoStage({
  peers,
  teacherOnlyMode = false,
}: VideoStageProps) {
  const { t } = useI18n();

  const sortedPeers = useMemo(() => {
    const visible = teacherOnlyMode
      ? peers.filter((p) => p.isTeacher || p.isLocal)
      : peers;

    return [...visible].sort((a, b) => {
      const aTeacher = a.isTeacher ? 1 : 0;
      const bTeacher = b.isTeacher ? 1 : 0;
      if (aTeacher !== bTeacher) return bTeacher - aTeacher;
      if (a.isLocal !== b.isLocal) return a.isLocal ? -1 : 1;
      return a.name.localeCompare(b.name, 'tr');
    });
  }, [peers, teacherOnlyMode]);

  const activeScreenSharer = sortedPeers.find(
    (p) => p.isScreenSharing && p.screenShareTrack
  );

  const privacyBanner = teacherOnlyMode ? (
    <div
      className="mx-3 sm:mx-5 mt-3 rounded-xl border px-3.5 py-2 flex items-center gap-2 text-xs shrink-0"
      style={{
        backgroundColor: 'var(--p-secondary-soft)',
        borderColor: 'var(--p-secondary)',
        color: 'var(--p-text)',
      }}
    >
      <ShieldCheck
        className="w-4 h-4 shrink-0"
        style={{ color: 'var(--p-secondary)' }}
      />
      <span>{t.classroom.privacyStudentBanner}</span>
    </div>
  ) : null;

  if (activeScreenSharer) {
    return (
      <div className="flex-1 min-h-0 flex flex-col">
        {privacyBanner}
        <div className="flex-1 min-h-0 flex flex-col md:flex-row gap-3 p-3 sm:p-4">
          <div className="flex-1 min-h-[260px] md:min-h-0">
            <ScreenShareView peer={activeScreenSharer} />
          </div>

          <aside className="flex md:flex-col gap-3 overflow-x-auto md:overflow-x-visible md:overflow-y-auto md:w-64 lg:w-72 shrink-0 pb-1 md:pb-0">
            {sortedPeers.map((peer) => (
              <VideoTile key={peer.id} peer={peer} compact />
            ))}
          </aside>
        </div>
      </div>
    );
  }

  const count = sortedPeers.length;
  const gridClass =
    count <= 1
      ? 'grid-cols-1 max-w-4xl mx-auto'
      : count === 2
        ? 'grid-cols-1 md:grid-cols-2 max-w-6xl mx-auto'
        : count <= 4
          ? 'grid-cols-1 sm:grid-cols-2 max-w-6xl mx-auto'
          : count <= 6
            ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
            : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4';

  return (
    <div className="flex-1 min-h-0 flex flex-col">
      {privacyBanner}
      <div className="flex-1 min-h-0 overflow-y-auto p-3 sm:p-5 flex">
        <div
          className={`grid ${gridClass} gap-3 sm:gap-4 w-full my-auto auto-rows-[minmax(200px,1fr)]`}
        >
          {sortedPeers.map((peer) => (
            <VideoTile key={peer.id} peer={peer} />
          ))}
        </div>
      </div>
    </div>
  );
}
