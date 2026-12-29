'use client';

import type { ActivityEntry } from '../lib/types';

interface ActivitySectionProps {
  activity: ActivityEntry[];
  answersToday: number;
  online: boolean;
}

export function ActivitySection({ activity, answersToday, online }: ActivitySectionProps) {
  return (
    <section className="card activity" aria-live="polite">
      <div className="activityHead">
        <span className="tag">Agent activity</span>
        <span className="routeBadge">
          {activity[0]
            ? `${activity[0].intent} → ${activity[0].specialist}`
            : 'Waiting for first question'}
        </span>
      </div>

      {activity.length === 0 ? (
        <p className="activityEmpty">
          Ask by voice or text. Language detected, specialist routing, source label and response
          time will appear here. Session only — no personal data is logged.
        </p>
      ) : (
        <ol className="activityLog">
          {activity.map((a, i) => (
            <li key={`${a.at}-${i}`}>
              <b>{a.at}</b>
              <span>Language: {a.lang}</span>
              <span>Intent: {a.intent}</span>
              <span>Specialist: {a.specialist}</span>
              <span className="dataChip">{a.label}</span>
              <span>{a.latency} ms</span>
              <span>Voiceover ready</span>
            </li>
          ))}
        </ol>
      )}

      <div className="statsStrip">
        <div>
          <b>{answersToday}</b>
          <span>Answers today (this device)</span>
        </div>
        <div>
          <b>3</b>
          <span>Specialists</span>
        </div>
        <div>
          <b>3</b>
          <span>Languages</span>
        </div>
        <div>
          <b>9</b>
          <span>Routing eval cases</span>
        </div>
        <div>
          <b>{online ? 'Live data' : 'Offline'}</b>
          <span>Marine mode</span>
        </div>
      </div>
    </section>
  );
}
