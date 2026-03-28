import clsx from 'clsx';
import { motion } from 'framer-motion';

export default function MessageList({ messages }) {
  return (
    <div className="banana-scrollbar flex-1 space-y-4 overflow-y-auto px-4 py-5 md:px-6">
      {messages.map((message, i) => (
        <motion.article
          key={message.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, delay: i * 0.04 }}
          className={clsx('flex', message.isSelf ? 'justify-end' : 'justify-start')}
        >
          <div className={clsx('w-full max-w-[90%] rounded-2xl p-4 shadow-sm md:max-w-[72%]', message.isSelf ? 'bg-denim-600 text-white' : 'bg-white')}>
            <div className="mb-2 flex items-center justify-between gap-3">
              <p className={clsx('font-semibold', message.isSelf ? 'text-banana-100' : 'text-overall-900')}>{message.user}</p>
              <p className={clsx('text-sm', message.isSelf ? 'text-denim-100' : 'text-overall-400')}>{message.time}</p>
            </div>
            <p className={clsx('text-base leading-relaxed', message.isSelf ? 'text-white' : 'text-overall-700')}>{message.text}</p>
          </div>
        </motion.article>
      ))}
    </div>
  );
}
