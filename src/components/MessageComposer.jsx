import { LoaderCircle, Mic, Paperclip, SendHorizontal } from 'lucide-react';

export default function MessageComposer({ draft, setDraft, onSend, isSending }) {
  return (
    <form
      className="border-t border-denim-100 bg-white/90 px-4 py-4 backdrop-blur md:px-6"
      onSubmit={(event) => {
        event.preventDefault();
        onSend();
      }}
    >
      <div className="flex items-center gap-2 rounded-2xl bg-denim-50 p-2">
        <button
          type="button"
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-denim-600 transition hover:bg-denim-100"
          aria-label="Attach file"
        >
          <Paperclip className="h-5 w-5" />
        </button>
        <input
          type="text"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Message your minions..."
          className="min-h-[44px] flex-1 bg-transparent px-1 text-base text-overall-900 placeholder:text-overall-400 outline-none"
        />
        <button
          type="button"
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-denim-600 transition hover:bg-denim-100"
          aria-label="Voice message"
        >
          <Mic className="h-5 w-5" />
        </button>
        <button
          type="submit"
          disabled={isSending}
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl bg-banana-500 text-overall-900 transition hover:brightness-105 active:scale-[0.98]"
          aria-label="Send message"
        >
          {isSending ? <LoaderCircle className="h-5 w-5 animate-spin" /> : <SendHorizontal className="h-5 w-5" />}
        </button>
      </div>
    </form>
  );
}
