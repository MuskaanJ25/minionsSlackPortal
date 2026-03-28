import clsx from 'clsx';
import { LoaderCircle, Mic, Paperclip, SendHorizontal } from 'lucide-react';

export default function MessageComposer({ draft, setDraft, onSend, isSending, disabled }) {
  return (
    <form
      className="border-t border-denim-100 bg-white/90 px-4 py-4 backdrop-blur md:px-6"
      onSubmit={(event) => {
        event.preventDefault();
        onSend();
      }}
    >
      <div className={clsx('flex items-center gap-2 rounded-2xl p-2', disabled ? 'bg-denim-50/70' : 'bg-denim-50')}>
        <button
          type="button"
          disabled={disabled}
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-denim-600 transition hover:bg-denim-100"
          aria-label="Attach file"
        >
          <Paperclip className="h-5 w-5" />
        </button>
        <input
          type="text"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder={disabled ? 'Connect Slack to write messages...' : 'Write to Slack...'}
          disabled={disabled}
          className="min-h-[44px] flex-1 bg-transparent px-1 text-base text-overall-900 placeholder:text-overall-400 outline-none"
        />
        <button
          type="button"
          disabled={disabled}
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-denim-600 transition hover:bg-denim-100"
          aria-label="Voice message"
        >
          <Mic className="h-5 w-5" />
        </button>
        <button
          type="submit"
          disabled={isSending || disabled}
          className={clsx(
            'inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-overall-900 transition active:scale-[0.98]',
            disabled ? 'bg-banana-200 text-overall-500' : 'bg-banana-500 hover:brightness-105'
          )}
          aria-label="Send message"
        >
          {isSending ? <LoaderCircle className="h-5 w-5 animate-spin" /> : <SendHorizontal className="h-5 w-5" />}
        </button>
      </div>
    </form>
  );
}
