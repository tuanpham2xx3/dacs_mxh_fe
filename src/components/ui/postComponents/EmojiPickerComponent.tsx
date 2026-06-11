import React from "react";

type EmojiPickerComponentProps = {
  setShowReactionPicker: (visible: boolean) => void;
  handleLike: (emoji: string) => void;
};

const reactions = ["👍", "❤️", "😂", "😢", "😡", "😮", "🥳"];

function EmojiPickerComponent({
  setShowReactionPicker,
  handleLike,
}: EmojiPickerComponentProps) {
  return (
    <div
      className="reaction-picker absolute left-0 top-full z-50 mt-2 flex gap-2 rounded-2xl border border-white/10 bg-zinc-950/95 p-2 shadow-2xl backdrop-blur"
      onMouseEnter={() => setShowReactionPicker(true)}
      onMouseLeave={() => setShowReactionPicker(false)}
    >
      {reactions.map((emoji) => (
        <button
          key={emoji}
          onClick={() => handleLike(emoji)}
          className="rounded-full px-2 py-1 text-xl transition hover:bg-white/10"
          type="button"
        >
          {emoji}
        </button>
      ))}
    </div>
  );
}

export default EmojiPickerComponent;
