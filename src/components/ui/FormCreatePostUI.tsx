import { useEffect, useState } from "react";
import { Image, Type, X } from "lucide-react";
import socket from "../../services/socket";
import defaultAvatar from "../../assets/imgs/avatardf.png";
import { useTheme } from "../../theme/ThemeProvider";
import type { User } from "../../types";
import { getImageSource } from "../../utils/media";
import { getStoredUser } from "../../utils/storage";
import { getDefaultPostTone, isDefaultPostTone, type PostTone } from "../../utils/themeColors";
import VisibilitySelect, { type VisibilityValue } from "./VisibilitySelect";

type SelectedFile = {
  file: File;
  preview: string;
};

type FormCreatePostProps = {
  setFormCreatePostVisible: (visible: boolean) => void;
  reloadPosts?: () => void;
  user?: User | null;
};

const FormCreatePost = ({
  setFormCreatePostVisible,
  reloadPosts,
  user: initialUser,
}: FormCreatePostProps) => {
  const { theme } = useTheme();
  const [postText, setPostText] = useState("");
  const [selectedFiles, setSelectedFiles] = useState<SelectedFile[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [postTone, setPostTone] = useState<PostTone>(() => getDefaultPostTone(theme));
  const [visibility, setVisibility] = useState<VisibilityValue>("public");
  const [user, setUser] = useState<User | null>(initialUser || null);
  const { backgroundColor, textColor } = postTone;

  const handleClose = () => {
    setFormCreatePostVisible(false);
    setPostText("");
    setSelectedFiles([]);
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    const filesWithPreview = files.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));
    setSelectedFiles((prevFiles) => [...prevFiles, ...filesWithPreview]);
  };

  const handleRemoveFile = (index: number) => {
    setSelectedFiles((prevFiles) => prevFiles.filter((_, fileIndex) => fileIndex !== index));
  };

  const handlePost = async () => {
    if (!postText.trim() || !user?.idUser) return;

    setIsLoading(true);

    try {
      const mediaFiles = await Promise.all(
        selectedFiles.map(async ({ file }) => {
          return new Promise((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => {
              resolve({
                name: file.name,
                type: file.type,
                data: reader.result,
              });
            };
            reader.readAsDataURL(file);
          });
        })
      );

      const timestamp = Date.now();
      const postId = timestamp.toString();

      const postData = {
        id: postId,
        postId,
        text: postText,
        idUser: user.idUser,
        textColor,
        backgroundColor,
        visibility,
        listFileUrl: mediaFiles,
        comments: [],
        createdAt: timestamp,
        toggle: false,
        groupedLikes: {},
        commentCount: 0,
      };

      socket.emit("newPost", {
        post: postData,
        infoUserList: {
          [user.idUser]: user,
        },
      });

      reloadPosts?.();
      handleClose();
    } catch (error) {
      console.error("Error posting:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!initialUser) {
      setUser(getStoredUser());
    }
  }, [initialUser]);

  useEffect(() => {
    setPostTone((currentTone) =>
      isDefaultPostTone(currentTone) ? getDefaultPostTone(theme) : currentTone
    );
  }, [theme]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4">
      <div className="app-card w-full max-w-[540px]">
        <div className="relative border-b border-white/10 p-5">
          <h1 className="text-center text-xl font-bold text-white">Tạo bài viết</h1>
          <button
            onClick={handleClose}
            className="app-icon-button absolute right-4 top-4 h-9 w-9"
            aria-label="Đóng"
            type="button"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex items-center gap-3 p-5">
          <img
            src={getImageSource(user?.avatar, defaultAvatar)}
            alt={user?.fullName || "Ảnh đại diện"}
            className="h-11 w-11 rounded-full object-cover ring-2 ring-white/10"
          />
          <div>
            <div className="font-semibold text-white">{user?.fullName || "Người dùng"}</div>
            <VisibilitySelect
              value={visibility}
              onChange={setVisibility}
              className="mt-1 w-40"
              buttonClassName="min-h-8 rounded-lg px-2 py-1"
            />
          </div>
        </div>

        <div className="grid gap-3 px-5 pb-5 sm:grid-cols-2">
          <label className="app-card-soft flex cursor-pointer items-center justify-between p-3 text-sm text-zinc-300">
            <span className="inline-flex items-center gap-2 font-semibold">
              <Type className="h-5 w-5" />
            </span>
            <span
              className="h-8 w-8 rounded-lg border border-white/20"
              style={{ backgroundColor: textColor }}
              aria-hidden="true"
            />
            <input
              className="sr-only"
              type="color"
              value={textColor}
              onChange={(event) =>
                setPostTone((currentTone) => ({
                  ...currentTone,
                  textColor: event.target.value,
                }))
              }
            />
          </label>
          <label className="app-card-soft flex cursor-pointer items-center justify-between p-3 text-sm text-zinc-300">
            <span className="font-semibold">Màu nền</span>
            <span
              className="h-8 w-8 rounded-full border border-white/20"
              style={{ backgroundColor }}
              aria-hidden="true"
            />
            <input
              className="sr-only"
              type="color"
              value={backgroundColor}
              onChange={(event) =>
                setPostTone((currentTone) => ({
                  ...currentTone,
                  backgroundColor: event.target.value,
                }))
              }
            />
          </label>
        </div>

        <div className="px-5">
          <textarea
            placeholder="Bạn đang nghĩ gì?"
            value={postText}
            onChange={(event) => setPostText(event.target.value)}
            style={{ color: textColor, backgroundColor }}
            className="min-h-[150px] w-full resize-none rounded-2xl border border-white/10 p-4 text-lg outline-none focus:border-violet-400"
          />
        </div>

        <div className="mx-5 mt-5 rounded-2xl border border-white/10 p-4">
          <div className="text-center">
            <label
              htmlFor="file-upload"
              className="mx-auto mb-3 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white/10 text-zinc-200 hover:bg-white/15"
            >
              <Image className="h-6 w-6" />
            </label>
            <div className="font-semibold text-white">Thêm ảnh hoặc video</div>
            <div className="text-sm text-zinc-500">Chọn nhiều tệp nếu cần</div>
            <input
              type="file"
              multiple
              accept="image/*,video/*"
              onChange={handleFileChange}
              className="hidden"
              id="file-upload"
            />
          </div>

          {selectedFiles.length > 0 && (
            <div className="mt-4 grid grid-cols-3 gap-2">
              {selectedFiles.map((fileData, index) => (
                <div key={`${fileData.preview}-${index}`} className="relative">
                  {fileData.file.type.startsWith("image/") ? (
                    <img
                      src={fileData.preview}
                      alt="Xem trước"
                      className="h-24 w-full rounded-xl object-cover"
                    />
                  ) : (
                    <video
                      src={fileData.preview}
                      className="h-24 w-full rounded-xl object-cover"
                      controls
                    />
                  )}
                  <button
                    onClick={() => handleRemoveFile(index)}
                    className="absolute right-1 top-1 rounded-full bg-black/70 p-1 text-white hover:bg-black"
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

        <div className="p-5">
          <button
            onClick={handlePost}
            disabled={!postText.trim() || isLoading}
            className="app-primary-button w-full px-4 py-3 disabled:cursor-not-allowed disabled:opacity-50"
            type="button"
          >
            {isLoading ? "Đang đăng..." : "Đăng bài"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default FormCreatePost;
