import React from 'react'

const EmojiPicker = ({ onSelect }) => {
  const emojis = [
    '😀', '😃', '😄', '😁', '😆', '😅', '😂', '🤣',
    '😊', '😇', '🙂', '🙃', '😉', '😌', '😍', '🥰',
    '😘', '😗', '😙', '😚', '😋', '😛', '😝', '😜',
    '🤪', '🤨', '🧐', '🤓', '😎', '🤩', '🥳', '😏',
    '👍', '👎', '👌', '🤞', '✌️', '🤟', '🤘', '👏',
    '🙌', '👐', '🤝', '🙏', '✍️', '💪', '💯', '🔥',
    '⭐', '🌟', '💫', '❤️', '💕', '💖', '💗', '💙',
    '💚', '💛', '🧡', '💜', '🤍', '🖤', '🤎', '💔'
  ]

  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-3 w-64">
      <div className="grid grid-cols-8 gap-2 max-h-48 overflow-y-auto">
        {emojis.map((emoji, index) => (
          <button
            key={index}
            onClick={() => onSelect(emoji)}
            className="w-8 h-8 flex items-center justify-center hover:bg-gray-100 rounded transition-colors text-lg"
            title={emoji}
          >
            {emoji}
          </button>
        ))}
      </div>
    </div>
  )
}

export default EmojiPicker




