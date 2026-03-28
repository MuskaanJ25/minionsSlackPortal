import { Bell, Pin, UsersRound } from 'lucide-react';

export default function ChatHeader({ title, topic, members }) {
  return (
    <header className="border-b border-denim-100 bg-white/85 px-4 py-4 backdrop-blur md:px-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-overall-900">{title}</h2>
          <p className="mt-1 text-base leading-relaxed text-overall-400">{topic}</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl bg-denim-50 text-denim-600 transition hover:bg-denim-100"
            aria-label="Pin channel"
          >
            <Pin className="h-4 w-4" />
          </button>
          <button
            type="button"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl bg-denim-50 text-denim-600 transition hover:bg-denim-100"
            aria-label="Notifications"
          >
            <Bell className="h-4 w-4" />
          </button>
        </div>
      </div>
      <div className="mt-3 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-banana-100 px-4 py-2 text-sm font-semibold text-overall-700">
        <UsersRound className="h-4 w-4" />
        {members} minions online
      </div>
    </header>
  );
}
