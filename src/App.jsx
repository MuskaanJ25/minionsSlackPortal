import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { MessageSquareDashed, Sparkles } from 'lucide-react';
import ChatHeader from './components/ChatHeader';
import MessageComposer from './components/MessageComposer';
import MessageList from './components/MessageList';
import WorkspaceSidebar from './components/WorkspaceSidebar';

export default function App() {
  const [activeTab, setActiveTab] = useState('channels');
  const [activeId, setActiveId] = useState('');
  const [channels, setChannels] = useState([]);
  const [dms, setDms] = useState([]);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState('');
  const [workspaceName, setWorkspaceName] = useState('Slack Workspace');
  const [workspaceLoading, setWorkspaceLoading] = useState(true);
  const [workspaceError, setWorkspaceError] = useState('');
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [messagesError, setMessagesError] = useState('');
  const [isSending, setIsSending] = useState(false);

  const activeList = activeTab === 'channels' ? channels : dms;
  const activeConversation = useMemo(() => activeList.find((item) => item.id === activeId) || null, [activeId, activeList]);
  const composerDisabled = workspaceLoading || !!workspaceError || !activeId;

  const loadWorkspace = async () => {
    setWorkspaceLoading(true);
    setWorkspaceError('');
    try {
      const response = await fetch('/api/slack/bootstrap');
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || data.setupHint || 'Failed to load Slack workspace.');

      setWorkspaceName(data.teamName || 'Slack Workspace');
      setChannels(data.channels || []);
      setDms(data.dms || []);
      const firstChannels = data.channels || [];
      const firstDms = data.dms || [];
      const nextActiveId = firstChannels[0]?.id || firstDms[0]?.id || '';
      const nextTab = firstChannels.length > 0 ? 'channels' : 'dms';
      setActiveTab(nextTab);
      setActiveId(nextActiveId);
    } catch (error) {
      setWorkspaceError(error.message || 'Could not connect to Slack');
    } finally {
      setWorkspaceLoading(false);
    }
  };

  const loadMessages = async (conversationId) => {
    if (!conversationId) {
      setMessages([]);
      return;
    }
    setMessagesLoading(true);
    setMessagesError('');
    try {
      const response = await fetch(`/api/slack/messages/${conversationId}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to load Slack messages.');
      setMessages(data.messages || []);
    } catch (error) {
      setMessagesError(error.message || 'Failed to load Slack messages.');
      setMessages([]);
    } finally {
      setMessagesLoading(false);
    }
  };

  useEffect(() => {
    loadWorkspace();
  }, []);

  useEffect(() => {
    loadMessages(activeId);
  }, [activeId]);

  const onSwitchTab = (tab) => {
    setActiveTab(tab);
    const nextList = tab === 'channels' ? channels : dms;
    setActiveId(nextList[0]?.id || '');
  };

  const handleSend = async () => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    if (!activeId) return;
    setIsSending(true);
    setMessagesError('');
    try {
      const response = await fetch('/api/slack/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ conversationId: activeId, text: trimmed }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to send message.');
      setDraft('');
      await loadMessages(activeId);
    } catch (error) {
      setMessagesError(error.message || 'Failed to send message.');
    } finally {
      setIsSending(false);
    }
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
          workspaceName={workspaceName}
        />

        <section className="flex min-h-[60vh] flex-1 flex-col">
          <ChatHeader
            title={activeConversation?.name || 'No conversation selected'}
            topic={activeConversation?.topic || 'Connect Slack to view your real conversations'}
            members={activeConversation?.members || 0}
          />
          {workspaceLoading ? (
            <div className="flex flex-1 items-center justify-center px-4 py-8">
              <p className="rounded-xl bg-white px-4 py-3 text-base text-overall-400 shadow-sm">Loading Slack workspace...</p>
            </div>
          ) : workspaceError ? (
            <div className="flex flex-1 items-center justify-center px-4 py-8">
              <div className="max-w-lg rounded-2xl bg-red-50 p-4 text-red-700 shadow-sm">
                <p className="font-semibold">Slack connection required</p>
                <p className="mt-1 text-sm">{workspaceError}</p>
                <button
                  type="button"
                  onClick={loadWorkspace}
                  className="mt-3 inline-flex min-h-[44px] items-center rounded-lg bg-red-600 px-4 text-white transition hover:bg-red-700"
                >
                  Retry
                </button>
              </div>
            </div>
          ) : (
            <MessageList messages={messages} isLoading={messagesLoading} error={messagesError} />
          )}
          <MessageComposer
            draft={draft}
            setDraft={setDraft}
            onSend={handleSend}
            isSending={isSending}
            disabled={composerDisabled}
          />
        </section>

        <aside className="hidden w-72 border-l border-denim-100 bg-denim-50/60 px-5 py-6 lg:block">
          <div className="mb-6 rounded-2xl bg-overall-900 p-4 text-white shadow-soft">
            <p className="mb-2 inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.2em] text-banana-300">
              <Sparkles className="h-4 w-4" />
              Live Sync
            </p>
            <h3 className="text-xl font-bold tracking-tight">Slack mirror</h3>
            <p className="mt-2 text-sm leading-relaxed text-denim-100">
              When Slack is connected, this view mirrors your real workspace, channels, DMs, and recent thread activity.
            </p>
          </div>

          <div className="space-y-3">
            <p className="text-sm font-semibold uppercase tracking-[0.14em] text-overall-400">Recent participants</p>
            {messages
              .slice(-6)
              .map((message) => message.user)
              .filter((value, index, all) => all.indexOf(value) === index)
              .slice(0, 4)
              .map((person) => (
              <div key={person} className="flex min-h-[44px] items-center gap-3 rounded-xl bg-white p-3 shadow-sm">
                <div className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-banana-300 text-overall-900">
                  <MessageSquareDashed className="h-4 w-4" />
                </div>
                <div>
                  <p className="font-semibold text-overall-900">{person}</p>
                  <p className="text-sm text-overall-400">Seen in this conversation</p>
                </div>
              </div>
              ))}
            {messages.length === 0 && <p className="text-sm text-overall-400">Connect Slack to load participants from a real thread.</p>}
          </div>
        </aside>
      </motion.div>
    </main>
  );
}
