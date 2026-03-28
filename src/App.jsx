import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Bot, Sparkles } from 'lucide-react';
import ChatHeader from './components/ChatHeader';
import MessageComposer from './components/MessageComposer';
import MessageList from './components/MessageList';
import WorkspaceSidebar from './components/WorkspaceSidebar';

const initialChannels = [
  {
    id: 'banana-labs',
    name: 'banana-labs',
    topic: 'Ship experiments fast and keep Gru posted.',
    members: 12,
    unread: 3,
    messages: [
      { id: 'c-1', user: 'Kevin', text: 'Prototype rocket skates passed test #3. Zero crashes this time.', time: '8:41 AM', isSelf: false },
      { id: 'c-2', user: 'Stuart', text: 'Uploading demo now. Need 2 reviewers for launch checklist.', time: '8:45 AM', isSelf: false },
      { id: 'c-3', user: 'You', text: 'I can review in 10 minutes. Tag me when the clip is up.', time: '8:46 AM', isSelf: true },
    ],
  },
  {
    id: 'mission-control',
    name: 'mission-control',
    topic: 'Daily standups, blockers, and mission timings.',
    members: 18,
    unread: 1,
    messages: [
      { id: 'c2-1', user: 'Bob', text: 'Reminder: standup starts at 09:00 with banana coffee.', time: '8:15 AM', isSelf: false },
      { id: 'c2-2', user: 'You', text: 'Noted. I will post deployment updates after standup.', time: '8:18 AM', isSelf: true },
    ],
  },
  {
    id: 'meme-factory',
    name: 'meme-factory',
    topic: 'Memes, reactions, and all non-critical chatter.',
    members: 28,
    unread: 0,
    messages: [
      { id: 'c3-1', user: 'Otto', text: 'New sticker pack uploaded: banana thumbs-up only.', time: 'Yesterday', isSelf: false },
    ],
  },
];

const initialDms = [
  {
    id: 'gru',
    name: 'Gru',
    topic: 'Direct line to boss-mode strategy.',
    members: 2,
    unread: 2,
    messages: [
      { id: 'd-1', user: 'Gru', text: 'Need a quick status summary for the portal launch.', time: '7:55 AM', isSelf: false },
      { id: 'd-2', user: 'You', text: 'On track. UI will be ready this morning.', time: '7:56 AM', isSelf: true },
    ],
  },
  {
    id: 'agnes',
    name: 'Agnes',
    topic: 'Wholesome feedback and design opinions.',
    members: 2,
    unread: 0,
    messages: [
      { id: 'd2-1', user: 'Agnes', text: 'Can we make the header extra sparkly?', time: 'Yesterday', isSelf: false },
    ],
  },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('channels');
  const [activeId, setActiveId] = useState(initialChannels[0].id);
  const [channels, setChannels] = useState(initialChannels);
  const [dms, setDms] = useState(initialDms);
  const [draft, setDraft] = useState('');

  const activeList = activeTab === 'channels' ? channels : dms;
  const activeConversation = useMemo(
    () => activeList.find((item) => item.id === activeId) || activeList[0],
    [activeId, activeList]
  );

  const onSwitchTab = (tab) => {
    setActiveTab(tab);
    const nextList = tab === 'channels' ? channels : dms;
    setActiveId(nextList[0].id);
  };

  const handleSend = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;

    const message = {
      id: `${activeId}-${Date.now()}`,
      user: 'You',
      text: trimmed,
      time: 'Now',
      isSelf: true,
    };

    if (activeTab === 'channels') {
      setChannels((current) =>
        current.map((item) => (item.id === activeId ? { ...item, messages: [...item.messages, message] } : item))
      );
    } else {
      setDms((current) =>
        current.map((item) => (item.id === activeId ? { ...item, messages: [...item.messages, message] } : item))
      );
    }
    setDraft('');
  };

  return (
    <main className="min-h-screen px-0 py-0 md:p-4">
      <motion.div
        className="mx-auto flex min-h-screen w-full max-w-7xl flex-col overflow-hidden bg-white/90 shadow-soft md:min-h-[90vh] md:flex-row md:rounded-3xl"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
      >
        <WorkspaceSidebar
          activeTab={activeTab}
          setActiveTab={onSwitchTab}
          channels={channels}
          dms={dms}
          activeId={activeId}
          setActiveId={setActiveId}
        />

        <section className="flex min-h-[60vh] flex-1 flex-col">
          <ChatHeader title={activeConversation.name} topic={activeConversation.topic} members={activeConversation.members} />
          <MessageList messages={activeConversation.messages} />
          <MessageComposer draft={draft} setDraft={setDraft} onSend={handleSend} />
        </section>

        <aside className="hidden w-72 border-l border-denim-100 bg-denim-50/60 px-5 py-6 lg:block">
          <div className="mb-6 rounded-2xl bg-overall-900 p-4 text-white shadow-soft">
            <p className="mb-2 inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.2em] text-banana-300">
              <Sparkles className="h-4 w-4" />
              Sprint Focus
            </p>
            <h3 className="text-xl font-bold tracking-tight">Launch Portal v1</h3>
            <p className="mt-2 text-sm leading-relaxed text-denim-100">
              Keep updates concise, drop demos in-thread, and react with bananas when tasks are done.
            </p>
          </div>

          <div className="space-y-3">
            <p className="text-sm font-semibold uppercase tracking-[0.14em] text-overall-400">Online now</p>
            {['Kevin', 'Stuart', 'Bob', 'Otto'].map((person) => (
              <div key={person} className="flex min-h-[44px] items-center gap-3 rounded-xl bg-white p-3 shadow-sm">
                <div className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-banana-300 text-overall-900">
                  <Bot className="h-4 w-4" />
                </div>
                <div>
                  <p className="font-semibold text-overall-900">{person}</p>
                  <p className="text-sm text-overall-400">Building silly serious things</p>
                </div>
              </div>
            ))}
          </div>
        </aside>
      </motion.div>
    </main>
  );
}
