import React, { useCallback, useState } from "react";
import EmojiPicker from "emoji-picker-react";
import { ImageIcon, Send, Smile, X } from "lucide-react";
import socket from "../../../services/socket";
import defaultAvatar from "../../../assets/imgs/avatardf.png";
import { showAppAlert } from "../../../utils/appDialog";
import { getImageSource } from "../../../utils/media";
import { getStoredUser } from "../../../utils/storage";

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const SUPPORTED_FORMATS = ["image/jpeg", "image/png", "video/mp4"];

function CommentInput({
  postId,
  setCommentsList,
  setCommentCount,
  isReply,
  replyName,
  replyId,
  commentId,
  commentInputId,
}: any) {
  const [newComment, setNewComment] = useState(
    isReply || replyId ? `${replyName}: ` : ""
  );
  const [emojiPicker, setEmojiPicker] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<any[]>([]);

  const storedUser = getStoredUser();
  const idUser = storedUser?.idUser || "";

  const handleFileChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);

    const validFiles = files.filter((file) => {
      if (!SUPPORTED_FORMATS.includes(file.type)) {
        void showAppAlert({
          message: `Chỉ cho phép ảnh PNG, JPEG và video MP4: ${file.name}`,
          variant: "warning",
        });
        return false;
      }

      if (file.size > MAX_FILE_SIZE) {
        void showAppAlert({
          message: `Dung lượng tệp quá lớn: ${file.name}`,
          variant: "warning",
        });
        return false;
      }

      return true;
    });

    const filesWithPreview = validFiles.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));

    setSelectedFiles((prevFiles) => [...prevFiles, ...filesWithPreview]);
  }, []);

  const handleRemoveFile = useCallback((index: number) => {
    setSelectedFiles((prevFiles) => prevFiles.filter((_, fileIndex) => fileIndex !== index));
  }, []);

  const handleEmojiSelect = useCallback((emojiObject: any) => {
    setNewComment((prev) => prev + emojiObject.emoji);
    setEmojiPicker(false);
  }, []);

  const handleAddComment = useCallback(async () => {
    if (!newComment.trim()) return;

    const comment: any = {
      postId,
      idUser,
      text: newComment,
      user: storedUser,
    };

    const base64Files = await Promise.all(
      selectedFiles.map(({ file }) => {
        return new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () =>
            resolve({
              name: file.name,
              type: file.type,
              data: reader.result,
            });
          reader.onerror = (error) => reject(error);
          reader.readAsDataURL(file);
        });
      })
    );

    comment.listFileUrl = base64Files;

    if (isReply) {
      socket.emit("replyComment", { replyData: comment, commentId });
    } else if (replyId) {
      socket.emit("replyToReply", { replyData: comment, replyId });
    } else {
      socket.emit("newComment", { comment });
    }

    setNewComment("");
    setSelectedFiles([]);
  }, [
    commentId,
    idUser,
    isReply,
    newComment,
    postId,
    replyId,
    selectedFiles,
    storedUser,
  ]);

  return (
    <div
      className="app-card-soft flex items-start gap-3 p-4"
      id={`comment-${commentInputId}`}
    >
      <div className="h-10 w-10 flex-shrink-0 overflow-hidden rounded-full bg-zinc-800">
        <img
          src={getImageSource(storedUser?.avatar, defaultAvatar)}
          alt={storedUser?.fullName || "Người dùng"}
          className="h-full w-full object-cover"
        />
      </div>
      <div className="flex-1">
        <div className="relative">
          <textarea
            value={newComment}
            onChange={(event) => setNewComment(event.target.value)}
            placeholder={isReply ? "Viết câu trả lời..." : "Viết bình luận..."}
            className="app-input min-h-[48px] resize-none px-4 py-3 pr-12 text-[0.95rem]"
          />
          <button
            onClick={handleAddComment}
            className="absolute right-3 top-2.5 rounded-full p-1.5 text-violet-300 hover:bg-white/10 hover:text-white"
            type="button"
            aria-label="Gửi bình luận"
          >
            <Send className="h-5 w-5" />
          </button>
        </div>

        <div className="relative mt-2.5 flex items-center gap-2 px-1">
          <button
            onClick={() => setEmojiPicker(!emojiPicker)}
            className="app-icon-button h-9 w-9"
            type="button"
            aria-label="Chọn biểu cảm"
          >
            <Smile className="h-5 w-5" />
          </button>
          <label className="app-icon-button h-9 w-9 cursor-pointer">
            <input
              type="file"
              className="hidden"
              onChange={handleFileChange}
              multiple
              accept={SUPPORTED_FORMATS.join(",")}
            />
            <ImageIcon className="h-5 w-5" />
          </label>
          {emojiPicker && (
            <div className="absolute bottom-full left-0 z-50 mb-2 rounded-lg border border-white/10 shadow-2xl">
              <EmojiPicker onEmojiClick={handleEmojiSelect} />
            </div>
          )}
        </div>

        {selectedFiles.length > 0 && (
          <div className="mt-3 grid grid-cols-3 gap-2.5">
            {selectedFiles.map(({ preview, file }, index) => (
              <div key={`${preview}-${index}`} className="group relative">
                {file.type.startsWith("video/") ? (
                  <video
                    src={preview}
                    className="h-28 w-full rounded-xl border border-white/10 object-cover"
                    controls
                  />
                ) : (
                  <img
                    src={preview}
                    alt="Xem trước"
                    className="h-28 w-full rounded-xl border border-white/10 object-cover"
                  />
                )}
                <button
                  onClick={() => handleRemoveFile(index)}
                  className="absolute -right-2 -top-2 rounded-full bg-rose-500 p-1.5 text-white opacity-0 shadow-sm transition group-hover:opacity-100 hover:bg-rose-600"
                  type="button"
                  aria-label="Xóa tệp"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default CommentInput;
