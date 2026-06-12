import { useCallback, useEffect, useMemo, useState, type ChangeEvent } from "react";
import {
  Briefcase,
  Calendar,
  Camera,
  Edit3,
  GraduationCap,
  Image as ImageIcon,
  Link as LinkIcon,
  MapPin,
  Users,
} from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import defaultCoverImage from "../../assets/imgs/bg.jpg";
import defaultAvatar from "../../assets/imgs/avatardf.png";
import {
  getUserPhotos,
  getUserPosts,
  getUserProfileStats,
  getUserSharedPosts,
} from "../../services/postService";
import {
  getFriendsList,
  refreshStoredUser,
  getUserProfile,
  updateMyProfile,
  uploadProfileMedia,
  type UpdateProfilePayload,
} from "../../services/userService";
import type { Friend, PostFeedMap, ProfileMediaItem, User } from "../../types";
import { getImageSource, getMediaSource } from "../../utils/media";
import { getProfileHandle } from "../../utils/profileHandle";
import { getStoredUser, setStoredUser } from "../../utils/storage";
import FormCreatePost from "./FormCreatePostUI";
import HeaderUI from "./HeaderUI";
import { ProfileSkeleton } from "./loading";
import SocialPost from "./SocialPost";
import VisibilitySelect, {
  normalizeVisibilityValue,
  type VisibilityValue,
} from "./VisibilitySelect";

const tabs = ["Bài viết", "Giới thiệu", "Bạn bè", "Ảnh"];

const resolveProfileImage = (value: string | undefined, fallback: string) =>
  getImageSource(value, fallback);

type ProfileVisibility = VisibilityValue;
type ProfileGender = "Male" | "Female";

const normalizeGender = (value: unknown): ProfileGender =>
  value === "Female" ? "Female" : "Male";

const normalizeVisibility = (value: unknown): ProfileVisibility =>
  normalizeVisibilityValue(value);

const sanitizeText = (value: unknown) =>
  typeof value === "string" ? value.trim() : "";

const buildProfileDraft = (profileData: User): UpdateProfilePayload => ({
  fullName: profileData.fullName || "",
  nickname: profileData.nickname || "",
  birthday: profileData.birthday || profileData.dateOfBirth || "",
  residence: profileData.residence || "",
  education: profileData.education || "",
  workplace: profileData.workplace || "",
  website: profileData.website || "",
  bio: profileData.bio || "",
  gender: normalizeGender(profileData.gender),
  introVisibility: normalizeVisibility(profileData.introVisibility),
  friendsVisibility: normalizeVisibility(profileData.friendsVisibility),
  photosVisibility: normalizeVisibility(profileData.photosVisibility),
});

const sanitizeProfileDraft = (draft: UpdateProfilePayload): UpdateProfilePayload => ({
  fullName: sanitizeText(draft.fullName),
  nickname: sanitizeText(draft.nickname),
  birthday: sanitizeText(draft.birthday),
  residence: sanitizeText(draft.residence),
  education: sanitizeText(draft.education),
  workplace: sanitizeText(draft.workplace),
  website: sanitizeText(draft.website),
  bio: sanitizeText(draft.bio),
  gender: normalizeGender(draft.gender),
  introVisibility: normalizeVisibility(draft.introVisibility),
  friendsVisibility: normalizeVisibility(draft.friendsVisibility),
  photosVisibility: normalizeVisibility(draft.photosVisibility),
});

const pickChangedProfileFields = (
  nextDraft: UpdateProfilePayload,
  baseDraft: UpdateProfilePayload
): UpdateProfilePayload => {
  const next = sanitizeProfileDraft(nextDraft);
  const base = sanitizeProfileDraft(baseDraft);

  return (Object.keys(next) as Array<keyof UpdateProfilePayload>).reduce(
    (payload, field) => {
      if (next[field] !== base[field]) {
        return {
          ...payload,
          [field]: next[field],
        };
      }

      return payload;
    },
    {} as UpdateProfilePayload
  );
};

const mergePostFeedMaps = (
  first: PostFeedMap,
  second: PostFeedMap
): PostFeedMap =>
  Object.fromEntries(
    Object.entries({
      ...first,
      ...second,
    }).sort(
      ([, firstItem], [, secondItem]) =>
        Number(secondItem.post?.createdAt ?? secondItem.post?.sharedAt ?? 0) -
        Number(firstItem.post?.createdAt ?? firstItem.post?.sharedAt ?? 0)
    )
  );

const formatBirthday = (birthday?: string) => {
  if (!birthday) return "Chưa cập nhật ngày sinh";

  try {
    return new Date(birthday).toLocaleDateString("vi-VN");
  } catch {
    return birthday;
  }
};

const normalizeProfileId = (value: unknown) => {
  const profileId = String(value ?? "").trim();
  return profileId && profileId !== "undefined" && profileId !== "null"
    ? profileId
    : "";
};

const ProfileUI = () => {
  const navigate = useNavigate();
  const { userId } = useParams();
  const currentUser = getStoredUser();
  const currentUserId = normalizeProfileId(currentUser?.idUser);
  const profileId = normalizeProfileId(userId) || currentUserId;
  const [tabValue, setTabValue] = useState(0);
  const [profile, setProfile] = useState<User | null>(null);
  const [posts, setPosts] = useState<PostFeedMap>({});
  const [photos, setPhotos] = useState<ProfileMediaItem[]>([]);
  const [friends, setFriends] = useState<Friend[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [showPostForm, setShowPostForm] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [editDraft, setEditDraft] = useState<UpdateProfilePayload>({});
  const [baseDraft, setBaseDraft] = useState<UpdateProfilePayload>({});

  const isOwner = Boolean(
    profile?.isOwner ||
      (currentUser?.idUser && profile?.idUser && String(currentUser.idUser) === String(profile.idUser))
  );
  const avatarSrc = resolveProfileImage(profile?.avatar, defaultAvatar);
  const coverSrc = resolveProfileImage(profile?.background, defaultCoverImage);

  const loadProfileData = useCallback(async () => {
    if (!profileId) {
      const freshUser = await refreshStoredUser();
      const freshProfileId = normalizeProfileId(freshUser?.idUser);

      navigate(freshProfileId ? `/profile/${freshProfileId}` : "/login", {
        replace: true,
      });
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const profileData = await getUserProfile(profileId);

      if (!profileData) {
        if (!currentUserId || profileId === currentUserId) {
          const freshUser = await refreshStoredUser();
          const freshProfileId = normalizeProfileId(freshUser?.idUser);

          if (freshProfileId && freshProfileId !== profileId) {
            navigate(`/profile/${freshProfileId}`, { replace: true });
            return;
          }

          if (!freshProfileId) {
            navigate("/login", { replace: true });
            return;
          }
        }

        setError("Không tìm thấy trang cá nhân.");
        return;
      }

      setProfile(profileData);
      const nextDraft = buildProfileDraft(profileData);
      setEditDraft(nextDraft);
      setBaseDraft(nextDraft);
      setSaveError(null);

      const [userPosts, userSharedPosts, userPhotos, userFriends, profileStats] =
        await Promise.all([
          getUserPosts(profileData.idUser),
          getUserSharedPosts(profileData.idUser),
          profileData.canViewPhotos ? getUserPhotos(profileData.idUser) : Promise.resolve([]),
          profileData.canViewFriends
            ? getFriendsList(profileData.idUser)
            : Promise.resolve([]),
          getUserProfileStats(profileData.idUser),
        ]);

      setProfile({
        ...profileData,
        photos: profileStats.photoCount,
        likes: profileStats.likeCount,
        photoCount: profileStats.photoCount,
        likeCount: profileStats.likeCount,
      });
      setPosts(mergePostFeedMaps(userPosts, userSharedPosts));
      setPhotos(userPhotos);
      setFriends(userFriends);
    } catch (loadError) {
      console.error("Profile load error:", loadError);
      setError("Không thể tải trang cá nhân. Vui lòng thử lại sau.");
    } finally {
      setIsLoading(false);
    }
  }, [currentUserId, navigate, profileId]);

  useEffect(() => {
    loadProfileData();
  }, [loadProfileData]);

  const profileDetails = useMemo(
    () =>
      [
        profile?.bio,
        profile?.workplace ? `Làm việc tại ${profile.workplace}` : "",
        profile?.education ? `Học tại ${profile.education}` : "",
        profile?.residence ? `Sống tại ${profile.residence}` : "",
        profile?.website,
      ].filter(Boolean),
    [profile]
  );

  const handleDraftChange = (
    field: keyof UpdateProfilePayload,
    value: string
  ) => {
    setSaveError(null);
    setEditDraft((currentDraft) => ({
      ...currentDraft,
      [field]: value,
    }));
  };

  const handleSaveProfile = async () => {
    const changedPayload = pickChangedProfileFields(editDraft, baseDraft);

    if (Object.keys(changedPayload).length === 0) {
      setShowEditDialog(false);
      return;
    }

    setIsSaving(true);
    setSaveError(null);
    try {
      const updatedProfile = await updateMyProfile(changedPayload);
      if (updatedProfile) {
        const nextDraft = buildProfileDraft(updatedProfile);
        setProfile(updatedProfile);
        setEditDraft(nextDraft);
        setBaseDraft(nextDraft);
        if (currentUser?.idUser && String(currentUser.idUser) === String(updatedProfile.idUser)) {
          setStoredUser({
            ...currentUser,
            ...updatedProfile,
          });
        }
      }
      setShowEditDialog(false);
    } catch (saveError) {
      console.error("Profile save error:", saveError);
      setSaveError("Không thể lưu thông tin trang cá nhân. Vui lòng kiểm tra lại thông tin.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleProfileImageChange = async (
    event: ChangeEvent<HTMLInputElement>,
    field: "avatar" | "background"
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsSaving(true);
    try {
      const url = await uploadProfileMedia(file);
      if (!url) return;

      const updatedProfile = await updateMyProfile({ [field]: url });
      if (updatedProfile) {
        setProfile(updatedProfile);
        if (currentUser?.idUser && String(currentUser.idUser) === String(updatedProfile.idUser)) {
          setStoredUser({
            ...currentUser,
            ...updatedProfile,
          });
        }
      }
    } catch (uploadError) {
      console.error("Profile image upload error:", uploadError);
      setError("Không thể cập nhật hình ảnh.");
    } finally {
      event.target.value = "";
      setIsSaving(false);
    }
  };

  const renderPostList = (postMap: PostFeedMap, emptyText: string) => {
    const entries = Object.entries(postMap);

    if (entries.length === 0) {
      return <div className="app-card p-8 text-center text-zinc-500">{emptyText}</div>;
    }

    return (
      <div className="space-y-4">
        {entries.map(([postId, postData]) => {
          if (!postData?.post) return null;
          const author =
            postData.infoUserList[String(postData.post.idUser)] || profile || undefined;

          return (
            <SocialPost
              key={postId}
              postId={postData.post.postId || postId}
              groupedLikes={postData.groupedLikes}
              commentCountDefault={postData.commentCount}
              post={postData.post}
              user={author}
              currentUser={currentUser}
            />
          );
        })}
      </div>
    );
  };

  const renderIntro = () => (
    <section className="app-card p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-white">Giới thiệu</h2>
        {isOwner && (
          <button
            className="app-secondary-button px-4 py-2 text-sm"
            onClick={() => setShowEditDialog(true)}
            type="button"
          >
            Chỉnh sửa
          </button>
        )}
      </div>

      {!profile?.canViewIntro ? (
        <p className="mt-4 text-sm text-zinc-500">Thông tin giới thiệu đang được ẩn.</p>
      ) : profileDetails.length === 0 ? (
        <p className="mt-4 text-sm text-zinc-500">Chưa có thông tin giới thiệu.</p>
      ) : (
        <div className="mt-4 space-y-3 text-sm text-zinc-300">
          {profileDetails.map((detail) => (
            <p key={String(detail)}>{detail}</p>
          ))}
        </div>
      )}
    </section>
  );

  const renderQuickInfo = () => (
    <section className="app-card mt-6 p-5">
      <h2 className="text-lg font-bold text-white">Thông tin nhanh</h2>
      <dl className="mt-4 space-y-3 text-sm text-zinc-300">
        <div className="flex items-center gap-3">
          <Users className="h-5 w-5 text-violet-300" />
          <span>{profile?.friendCount || 0} bạn bè</span>
        </div>
        <div className="flex items-center gap-3">
          <Calendar className="h-5 w-5 text-violet-300" />
          <span>{formatBirthday(profile?.birthday || profile?.dateOfBirth)}</span>
        </div>
        {profile?.residence && (
          <div className="flex items-center gap-3">
            <MapPin className="h-5 w-5 text-violet-300" />
            <span>{profile.residence}</span>
          </div>
        )}
        {profile?.education && (
          <div className="flex items-center gap-3">
            <GraduationCap className="h-5 w-5 text-violet-300" />
            <span>{profile.education}</span>
          </div>
        )}
        {profile?.workplace && (
          <div className="flex items-center gap-3">
            <Briefcase className="h-5 w-5 text-violet-300" />
            <span>{profile.workplace}</span>
          </div>
        )}
        {profile?.website && (
          <div className="flex items-center gap-3">
            <LinkIcon className="h-5 w-5 text-violet-300" />
            <span>{profile.website}</span>
          </div>
        )}
      </dl>
    </section>
  );

  const renderFriends = () => {
    if (!profile?.canViewFriends) {
      return <div className="app-card p-8 text-center text-zinc-500">Danh sách bạn bè đang được ẩn.</div>;
    }

    if (friends.length === 0) {
      return <div className="app-card p-8 text-center text-zinc-500">Chưa có bạn bè để hiển thị.</div>;
    }

    return (
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {friends.map((friend) => (
          <button
            key={friend.idUser || friend.id}
            onClick={() => navigate(`/profile/${friend.idUser || friend.id}`)}
            className="app-card-soft flex items-center gap-3 p-4 text-left"
            type="button"
          >
            <img
              src={resolveProfileImage(friend.avatar, defaultAvatar)}
              alt={friend.fullName || friend.name || "Bạn bè"}
              className="h-14 w-14 rounded-full object-cover"
            />
            <span className="font-semibold text-white">
              {friend.fullName || friend.name || "Người dùng"}
            </span>
          </button>
        ))}
      </section>
    );
  };

  const renderPhotos = () => {
    if (!profile?.canViewPhotos) {
      return <div className="app-card p-8 text-center text-zinc-500">Ảnh đang được ẩn.</div>;
    }

    if (photos.length === 0) {
      return <div className="app-card p-8 text-center text-zinc-500">Chưa có ảnh hoặc video.</div>;
    }

    return (
      <section className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {photos.map((item) => {
          const src = getMediaSource(item.url);

          return item.type === "video" ? (
            <video
              key={`${item.postId}-${item.url}`}
              src={src}
              controls
              className="aspect-square w-full rounded-xl object-cover"
            />
          ) : (
            <img
              key={`${item.postId}-${item.url}`}
              src={src}
              alt="Ảnh trang cá nhân"
              className="aspect-square w-full rounded-xl object-cover"
            />
          );
        })}
      </section>
    );
  };

  if (isLoading) {
    return (
      <div className="app-page min-h-[100dvh]">
        <HeaderUI showShortcuts />
        <main className="px-4 pb-6 pt-20">
          <ProfileSkeleton />
        </main>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="app-page min-h-[100dvh]">
        <HeaderUI showShortcuts />
        <main className="flex min-h-[100dvh] items-center justify-center pt-20">
        <div className="app-card p-6 text-center text-zinc-400">
          {error || "Không tìm thấy trang cá nhân."}
        </div>
        </main>
      </div>
    );
  }

  return (
    <div className="app-page min-h-[100dvh]">
      <HeaderUI showShortcuts />
      <main className="px-4 pb-6 pt-20">
      <div className="mx-auto max-w-6xl">
        <section className="app-card mb-6 overflow-hidden">
          <div className="relative h-72">
            <img
              src={coverSrc}
              alt="Ảnh bìa hồ sơ"
              className="h-full w-full object-cover opacity-85"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
            {isOwner && (
              <>
                <label className="app-secondary-button absolute bottom-4 right-4 inline-flex cursor-pointer items-center gap-2 px-4 py-2 text-sm">
                  <Camera className="h-4 w-4" />
                  Ảnh bìa
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(event) => handleProfileImageChange(event, "background")}
                  />
                </label>
              </>
            )}
          </div>

          <div className="flex flex-col gap-4 px-6 pb-6 md:flex-row md:items-end">
            <div className="relative -mt-16 h-40 w-40 shrink-0">
              <img
                src={avatarSrc}
                alt={profile.fullName || "Ảnh đại diện"}
                className="h-40 w-40 rounded-3xl border-4 border-zinc-950 object-cover shadow"
              />
              {isOwner && (
                <label className="app-icon-button absolute bottom-3 right-3 flex h-10 w-10 cursor-pointer items-center justify-center">
                  <Camera className="h-5 w-5" />
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(event) => handleProfileImageChange(event, "avatar")}
                  />
                </label>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <h1 className="truncate text-3xl font-bold text-white">
                {profile.fullName || "Người dùng"}
              </h1>
              <p className="mt-1 text-sm text-zinc-500">
                @{getProfileHandle(profile)}
              </p>
            </div>

            {isOwner && (
              <button
                className="app-primary-button inline-flex items-center justify-center gap-2 px-5 py-3 text-sm"
                onClick={() => setShowEditDialog(true)}
                type="button"
              >
                <Edit3 className="h-4 w-4" />
                Chỉnh sửa trang cá nhân
              </button>
            )}
          </div>
        </section>

        <div className="mb-6 border-b border-white/10">
          <div className="flex gap-2 overflow-x-auto">
            {tabs.map((tab, index) => (
              <button
                key={tab}
                onClick={() => setTabValue(index)}
                className={`whitespace-nowrap border-b-2 px-4 py-3 text-sm font-semibold ${
                  tabValue === index
                    ? "border-violet-400 text-white"
                    : "border-transparent text-zinc-500 hover:text-white"
                }`}
                type="button"
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="min-h-[calc(100dvh-18rem)]">
          {tabValue === 0 && (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
              <aside className="md:col-span-5 lg:col-span-4">
                {renderIntro()}
                {renderQuickInfo()}
              </aside>

              <section className="md:col-span-7 lg:col-span-8">
                {isOwner && (
                  <div className="app-card mb-6 p-5">
                    <button
                      className="app-secondary-button flex w-full items-center justify-center gap-2 px-4 py-3 text-sm"
                      onClick={() => setShowPostForm(true)}
                      type="button"
                    >
                      <ImageIcon className="h-5 w-5 text-green-300" />
                      Tạo bài viết trên trang cá nhân
                    </button>
                  </div>
                )}
                {renderPostList(posts, "Chưa có bài viết nào trên trang cá nhân.")}
              </section>
            </div>
          )}

          {tabValue === 1 && renderIntro()}
          {tabValue === 2 && renderFriends()}
          {tabValue === 3 && renderPhotos()}
        </div>
      </div>

      {showPostForm && (
        <FormCreatePost
          setFormCreatePostVisible={setShowPostForm}
          reloadPosts={() => window.setTimeout(loadProfileData, 300)}
          user={currentUser}
        />
      )}

      {showEditDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4">
          <div className="app-card w-full max-w-2xl p-6">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-xl font-bold text-white">Chỉnh sửa trang cá nhân</h2>
              <button
                className="app-secondary-button px-4 py-2 text-sm"
                onClick={() => {
                  setSaveError(null);
                  setShowEditDialog(false);
                }}
                type="button"
              >
                Đóng
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="text-sm text-zinc-300">
                Họ tên
                <input
                  className="app-input mt-1 p-3"
                  value={editDraft.fullName || ""}
                  onChange={(event) => handleDraftChange("fullName", event.target.value)}
                />
              </label>
              <label className="text-sm text-zinc-300">
                Biệt danh
                <input
                  className="app-input mt-1 p-3"
                  value={editDraft.nickname || ""}
                  onChange={(event) => handleDraftChange("nickname", event.target.value)}
                />
              </label>
              <label className="text-sm text-zinc-300">
                Ngày sinh
                <input
                  type="date"
                  className="app-input mt-1 p-3"
                  value={String(editDraft.birthday || "").slice(0, 10)}
                  onChange={(event) => handleDraftChange("birthday", event.target.value)}
                />
              </label>
              <label className="text-sm text-zinc-300">
                Giới tính
                <select
                  className="app-input mt-1 p-3"
                  value={editDraft.gender || "Male"}
                  onChange={(event) => handleDraftChange("gender", event.target.value)}
                >
                  <option value="Male">Nam</option>
                  <option value="Female">Nữ</option>
                </select>
              </label>
              <label className="text-sm text-zinc-300">
                Nơi ở
                <input
                  className="app-input mt-1 p-3"
                  value={editDraft.residence || ""}
                  onChange={(event) => handleDraftChange("residence", event.target.value)}
                />
              </label>
              <label className="text-sm text-zinc-300">
                Học vấn
                <input
                  className="app-input mt-1 p-3"
                  value={editDraft.education || ""}
                  onChange={(event) => handleDraftChange("education", event.target.value)}
                />
              </label>
              <label className="text-sm text-zinc-300">
                Công việc
                <input
                  className="app-input mt-1 p-3"
                  value={editDraft.workplace || ""}
                  onChange={(event) => handleDraftChange("workplace", event.target.value)}
                />
              </label>
              <label className="text-sm text-zinc-300">
                Website
                <input
                  className="app-input mt-1 p-3"
                  value={editDraft.website || ""}
                  onChange={(event) => handleDraftChange("website", event.target.value)}
                />
              </label>
              <label className="text-sm text-zinc-300 sm:col-span-2">
                Giới thiệu
                <textarea
                  rows={4}
                  className="app-input mt-1 resize-none p-3"
                  value={editDraft.bio || ""}
                  onChange={(event) => handleDraftChange("bio", event.target.value)}
                />
              </label>
              {(["introVisibility", "friendsVisibility", "photosVisibility"] as const).map(
                (field) => (
                  <label key={field} className="text-sm text-zinc-300">
                    {field === "introVisibility"
                      ? "Quyền xem giới thiệu"
                      : field === "friendsVisibility"
                      ? "Quyền xem bạn bè"
                      : "Quyền xem ảnh"}
                    <VisibilitySelect
                      value={normalizeVisibility(editDraft[field])}
                      onChange={(nextValue) => handleDraftChange(field, nextValue)}
                      className="mt-1"
                    />
                  </label>
                )
              )}
            </div>

            {saveError && (
              <div className="mt-4 rounded-lg border border-red-300/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                {saveError}
              </div>
            )}

            <div className="mt-6 flex justify-end gap-3">
              <button
                className="app-secondary-button px-4 py-2"
                onClick={() => {
                  setSaveError(null);
                  setShowEditDialog(false);
                }}
                type="button"
              >
                Hủy
              </button>
              <button
                className="app-primary-button px-4 py-2 disabled:opacity-60"
                onClick={handleSaveProfile}
                disabled={isSaving}
                type="button"
              >
                {isSaving ? "Đang lưu..." : "Lưu thay đổi"}
              </button>
            </div>
          </div>
        </div>
      )}
      </main>
    </div>
  );
};

export default ProfileUI;
