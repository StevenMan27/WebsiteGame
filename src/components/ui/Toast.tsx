import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { slideRight } from '../../engine/motion';

export interface ToastMessage {
  id: number;
  text: string;
}

interface ToastListProps {
  items: ToastMessage[];
  onDismiss: (id: number) => void;
}

export function ToastList({ items, onDismiss }: ToastListProps) {
  return (
    <div className="toast-region" role="status" aria-live="polite">
      <AnimatePresence initial={false}>
        {items.map((item) => (
          <motion.div
            key={item.id}
            className="toast"
            variants={slideRight}
            initial="initial"
            animate="animate"
            exit="exit"
          >
            <span>{item.text}</span>
            <button
              type="button"
              className="toast-close"
              onClick={() => onDismiss(item.id)}
              aria-label="Tutup notifikasi"
            >
              <X size={16} aria-hidden="true" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
