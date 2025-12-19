import { useEffect, useState } from 'react';
import { useSessionStore } from '../store/session';
import { SectionCard } from './SectionCard';

const inputClass =
  'w-full rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm shadow-inner focus:border-slate-500 focus:outline-none focus:ring-2 focus:ring-slate-500/40';

export function SessionPanel() {
  const { identity, role, setIdentity, setRole, reset } = useSessionStore();
  const [draftIdentity, setDraftIdentity] = useState(identity ?? '');
  const [draftRole, setDraftRole] = useState(role ?? '');

  useEffect(() => {
    setDraftIdentity(identity ?? '');
    setDraftRole(role ?? '');
  }, [identity, role]);

  const handleSave = () => {
    setIdentity(draftIdentity.trim() || null);
    setRole(draftRole.trim() || null);
  };

  const handleReset = () => {
    reset();
    setDraftIdentity('');
    setDraftRole('');
  };

  return (
    <SectionCard
      title="Session context"
      subtitle="Persist the Fabric identity/role used to pre-fill API requests."
    >
      <div className="grid gap-4 md:grid-cols-3">
        <label className="space-y-1 text-sm font-medium text-slate-600">
          <span>Identity / Caller ID</span>
          <input
            value={draftIdentity}
            onChange={(event) => setDraftIdentity(event.target.value)}
            placeholder="e.g. manufacturer"
            className={inputClass}
          />
        </label>
        <label className="space-y-1 text-sm font-medium text-slate-600">
          <span>Role</span>
          <input
            value={draftRole}
            onChange={(event) => setDraftRole(event.target.value)}
            placeholder="e.g. manufacturer"
            className={inputClass}
          />
        </label>
        <div className="flex flex-col gap-2 pt-6 md:pt-0">
          <button
            type="button"
            onClick={handleSave}
            className="rounded-2xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-slate-800"
          >
            Save session
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="rounded-2xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:border-slate-400"
          >
            Clear
          </button>
        </div>
      </div>
    </SectionCard>
  );
}

