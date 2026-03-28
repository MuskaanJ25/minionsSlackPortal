import clsx from 'clsx';
import { Hash, MessageSquareMore, Rocket, Search, SmilePlus } from 'lucide-react';
import { motion } from 'framer-motion';

export default function WorkspaceSidebar({
  activeTab,
  setActiveTab,
  channels,
  dms,
  activeId,
  setActiveId,
  workspaceName,
}) {
  const activeList = activeTab === 'channels' ? channels : dms;

  return (
    <aside className="w-full border-b border-denim-100 bg-overall-900 px-4 py-4 text-white md:w-80 md:border-b-0 md:border-r md:border-denim-700/40 md:px-5">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-banana-300">Workspace</p>
          <h1 className="text-2xl font-extrabold tracking-tight text-banana-500">{workspaceName || 'Slack Workspace'}</h1>
        </div>
        <button
          type="button"
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-banana-500/20 text-banana-300 transition hover:bg-banana-500/35"
          aria-label="Add teammate"
        >
          <SmilePlus className="h-5 w-5" />
        </button>
      </div>

      <label className="mb-4 flex min-h-[44px] items-center gap-2 rounded-xl bg-denim-700/45 px-3">
        <Search className="h-4 w-4 text-denim-100" />
        <input
          type="text"
          value=""
          readOnly
          placeholder="Search conversations"
          className="w-full bg-transparent text-base text-denim-50 placeholder:text-denim-100/80 outline-none"
        />
      </label>

      <div className="mb-4 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => setActiveTab('channels')}
          className={clsx(
            'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-3 text-base font-semibold transition',
            activeTab === 'channels'
              ? 'bg-banana-500 text-overall-900'
              : 'bg-denim-700/40 text-denim-50 hover:bg-denim-700/60'
          )}
        >
          <Hash className="h-4 w-4" />
          Channels
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('dms')}
          className={clsx(
            'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-3 text-base font-semibold transition',
            activeTab === 'dms'
              ? 'bg-banana-500 text-overall-900'
              : 'bg-denim-700/40 text-denim-50 hover:bg-denim-700/60'
          )}
        >
          <MessageSquareMore className="h-4 w-4" />
          DMs
        </button>
      </div>

      <div className="banana-scrollbar flex max-h-[240px] flex-col gap-2 overflow-y-auto pr-1 md:max-h-[calc(100vh-250px)]">
        {activeList.length === 0 && (
          <div className="rounded-xl bg-denim-700/30 p-4 text-sm text-denim-100">
            No {activeTab === 'channels' ? 'channels' : 'DMs'} are available yet.
          </div>
        )}
        {activeList.map((item, i) => (
          <motion.button
            key={item.id}
            type="button"
            onClick={() => setActiveId(item.id)}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: i * 0.06 }}
            className={clsx(
              'flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3 text-left text-base font-medium transition',
              activeId === item.id
                ? 'bg-banana-500 text-overall-900 shadow-soft'
                : 'bg-denim-700/30 text-denim-50 hover:bg-denim-700/45'
            )}
          >
            {activeTab === 'channels' ? <Hash className="h-4 w-4 shrink-0" /> : <Rocket className="h-4 w-4 shrink-0" />}
            <span className="truncate">{item.name}</span>
            {!!item.unread && (
              <span className="ml-auto rounded-full bg-overall-900/80 px-2 py-0.5 text-xs font-bold text-banana-300">
                {item.unread}
              </span>
            )}
          </motion.button>
        ))}
      </div>
    </aside>
  );
}
