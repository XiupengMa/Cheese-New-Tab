import { useState } from 'react';

interface Props {
  value: string;
  onChange: (emoji: string) => void;
}

const COMMON_EMOJIS = [
  '⭐', '📚', '🔍', '📌', '💼', '🎯', '🚀', '💡',
  '📝', '📊', '📈', '🎨', '🎵', '🎮', '⚽', '🏀',
  '🌟', '🔥', '💎', '🎁', '📱', '💻', '⌨️', '🖥️',
  '📷', '🎬', '📺', '☕', '🍕', '🌮', '🍔', '🍰',
  '🌈', '⚡', '🌙', '☀️', '🌍', '🎪', '🎭', '🎤',
  '📧', '📮', '📦', '🏆', '🎓', '💰', '📖', '✏️',
];

export default function EmojiPicker({ value, onChange }: Props) {
  const [customEmoji, setCustomEmoji] = useState(value);

  return (
    <div>
      <div className="grid grid-cols-8 gap-2 mb-3">
        {COMMON_EMOJIS.map((emoji) => (
          <button
            key={emoji}
            type="button"
            onClick={() => onChange(emoji)}
            className="text-2xl p-2 rounded-lg transition-all hover:bg-opacity-50"
            style={{
              backgroundColor: value === emoji ? 'var(--accent)' : 'transparent',
              border: value === emoji ? '2px solid var(--accent)' : '2px solid transparent',
            }}
          >
            {emoji}
          </button>
        ))}
      </div>

      <div>
        <label className="block text-sm mb-2" style={{ color: 'var(--modal-text)' }}>
          Or enter any emoji
        </label>
        <input
          type="text"
          value={customEmoji}
          onChange={(e) => {
            setCustomEmoji(e.target.value);
            if (e.target.value) {
              onChange(e.target.value);
            }
          }}
          placeholder="Type or paste emoji"
          className="input"
          maxLength={2}
        />
      </div>
    </div>
  );
}
