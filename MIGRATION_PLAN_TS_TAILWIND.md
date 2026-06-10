# Ke hoach migrate du an sang TypeScript va Tailwind

Ngay tao: 2026-06-10

## 1. Muc tieu

Chuyen toan bo frontend React hien tai tu JavaScript/JSX sang TypeScript/TSX va chuan hoa giao dien ve Tailwind CSS, nhung phai giu hanh vi hien tai cua ung dung.

Ket qua mong muon:

- Tat ca file source trong `src/` duoc migrate sang `.ts` hoac `.tsx`.
- Co type ro rang cho user, post, comment, notification, friend, chat, API response, socket event va Firebase/WebRTC data.
- `npm run build` pass khong loi.
- Co script `npm run typecheck` va pass.
- Test hien tai duoc cap nhat de phan anh ung dung that, khong con test mau CRA.
- Tailwind config dung, khong bi ghi de plugin.
- UI dung Tailwind la chinh; loai bo MUI neu khong con component nao phu thuoc.
- CSS global chi giu nhung phan that su can: base styles, third-party overrides, animation/keyframes chua thay the duoc.

## 2. Hien trang da ghi nhan

### 2.1 Stack hien tai

- React `18.3.1`
- Create React App voi `react-scripts 5.0.1`
- React Router DOM `6.27.0`
- Tailwind CSS `3.4.12`
- Axios
- Socket.IO client
- Firebase Auth + Realtime Database
- WebRTC video call
- MUI dang duoc dung trong `ProfileUI.js`
- Icon libraries dang dung lan lon: `react-icons`, `lucide-react`, `@mui/icons-material`, `@heroicons/react`

### 2.2 Cau truc source

Dang co:

- `57` file `.js`
- `8` file `.jsx`
- `5` file `.css`

Nhom chinh:

- Entry/router: `src/index.js`, `src/App.js`
- UI: `src/components/ui/**`
- Post components: `src/components/ui/postComponents/**`
- Chat form: `src/components/ui/ChatForm/**`
- Services: `src/services/**`
- Controllers: `src/controller/**`
- Hooks: `src/hooks/**`
- Utils: `src/utils/**`
- Firebase config: `src/config/firebaseConfig.js`
- Asset exports: `src/assets/imgs/index.js`

### 2.3 Build baseline

Lenh da chay:

```bash
npm run build
```

Ket qua:

- Build production pass.
- Co warning ESLint ve bien khong dung, hook dependency thieu va anonymous default export.

Warning dang co:

- `FriendsUI.js`: `getFriendsList` import nhung khong dung.
- `HomePageUI.js`: `friendRequests`, `setIdUser` khong dung.
- `NotificationsUI.js`: `setIdUser` khong dung.
- `SocialPost.js`: `likeCount`, `setIdUser` khong dung; `useEffect` thieu dependency `idUser`.
- `UserSearchUI.js`: `suggestedFriends` khong dung; `useEffect` thieu dependency `handleSearch`.
- `CommentInput.jsx`: `useEffect` khong dung; `useCallback` thieu dependency `replyId`.
- `CommentList.jsx`: `useEffect` thieu dependency `updateNestedReplies`.
- `SubPost.jsx`: `useEffect` thieu dependency `postId`.
- `VideoCallService.js`: anonymous default export.

### 2.4 Test baseline

`src/App.test.js` van la test mau cua CRA:

```js
screen.getByText(/learn react/i)
```

Test nay khong phu hop voi app hien tai. Khi chay:

```bash
npm test -- --watchAll=false
```

Lenh bi timeout trong moi truong hien tai, nen can xu ly rieng trong phase test.

### 2.5 Tailwind hien tai

Tailwind da duoc import trong `src/index.css`:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

Nhung `tailwind.config.js` dang co loi:

```js
plugins: [require("tailwindcss-motion")],
plugins: [require("tailwind-scrollbar-hide")],
```

Khai bao `plugins` hai lan lam dong dau bi ghi de. Can gop lai thanh mot mang.

### 2.6 Van de encoding

Nhieu chuoi tieng Viet trong source dang bi mojibake. Vi du: cac chuoi hien thi loi cho "Loi", "Dang tai", "Ban be" trong nhieu component.

Khong nen sua bang tay tung chuoi trong luc rename file neu chua xac dinh encoding goc. Nen tach thanh mot task rieng hoac sua co kiem soat theo man hinh.

## 3. Nguyen tac migrate

1. Khong doi duoi hang loat tat ca file ngay tu dau.
2. Migrate theo lop phu thuoc: types -> services -> controllers/hooks/utils -> components.
3. Sau moi phase phai chay build/typecheck.
4. Khong thay doi shape API neu chua co test hoac chua kiem tra response that tu backend.
5. Voi data lay tu `localStorage`, phai parse an toan truoc khi gan type.
6. Voi dynamic style nhu mau chu/mau nen cua bai viet, co the giu inline style hoac chuyen sang CSS variable; khong ep thanh Tailwind class dong vi Tailwind khong generate class runtime.
7. UI Tailwind nen lam theo component hien tai, khong refactor layout lon neu khong can.
8. Doi MUI sang Tailwind sau khi TypeScript da on dinh, vi `ProfileUI` co nhieu `sx` va component MUI.

## 4. Phase 0 - Chuan hoa baseline

Muc tieu: co diem xuat phat sach truoc khi migrate.

Viec can lam:

- Tao branch rieng, vi du:

```bash
git checkout -b migrate/typescript-tailwind
```

- Chay baseline:

```bash
npm run build
npm test -- --watchAll=false
```

- Ghi lai warning hien co.
- Sua `tailwind.config.js`:

```js
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        "custom-dark": "rgba(21, 45, 67, 0.164)",
      },
    },
  },
  plugins: [
    require("tailwindcss-motion"),
    require("tailwind-scrollbar-hide"),
  ],
};
```

- Kiem tra lai `npm run build`.
- Khong sua encoding o phase nay, chi ghi nhan.

Output cua phase:

- Tailwind config dung.
- Build van pass.
- Warning baseline duoc biet ro.

## 5. Phase 1 - Them TypeScript vao CRA

Muc tieu: du an co the compile song song JS va TS.

### 5.1 Cai dependency

```bash
npm install -D typescript @types/react @types/react-dom @types/node @types/jest
```

Neu can type cho thu vien:

```bash
npm install -D @types/react-router-dom
```

Luu y: React Router DOM v6 da co type san, thuong khong can `@types/react-router-dom`.

### 5.2 Them script

Trong `package.json`, them:

```json
{
  "scripts": {
    "typecheck": "tsc --noEmit"
  }
}
```

Giu nguyen cac script hien co:

- `start`
- `build`
- `test`
- `eject`

### 5.3 Tao `tsconfig.json`

De migrate dan dan, ban dau nen de `strict: false` va `allowJs: true`.

```json
{
  "compilerOptions": {
    "target": "es5",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "esModuleInterop": true,
    "allowSyntheticDefaultImports": true,
    "strict": false,
    "forceConsistentCasingInFileNames": true,
    "noFallthroughCasesInSwitch": true,
    "module": "esnext",
    "moduleResolution": "node",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx"
  },
  "include": ["src"]
}
```

Sau khi migrate gan xong, bat dan:

- `noImplicitAny`
- `strictNullChecks`
- `strict`

### 5.4 Tao declaration cho CRA

Tao file:

```text
src/react-app-env.d.ts
```

Noi dung:

```ts
/// <reference types="react-scripts" />
```

### 5.5 Doi entry dau tien

Rename:

- `src/index.js` -> `src/index.tsx`
- `src/App.js` -> `src/App.tsx`
- `src/App.test.js` -> `src/App.test.tsx`
- `src/reportWebVitals.js` -> `src/reportWebVitals.ts`
- `src/setupTests.js` -> `src/setupTests.ts`

Kiem tra:

```bash
npm run typecheck
npm run build
```

Output cua phase:

- Du an chap nhan `.ts` va `.tsx`.
- Entry app da migrate.
- Build pass.

## 6. Phase 2 - Tao type model dung chung

Muc tieu: co type nen truoc khi migrate services/components.

De xuat tao thu muc:

```text
src/types/
  api.ts
  auth.ts
  user.ts
  post.ts
  comment.ts
  notification.ts
  chat.ts
  socket.ts
  firebase.ts
  index.ts
```

### 6.1 Type co ban

`src/types/common.ts`:

```ts
export type Id = string | number;

export type Nullable<T> = T | null;

export type LoadingState = "idle" | "loading" | "success" | "error";
```

### 6.2 User

`src/types/user.ts`:

```ts
import type { Id } from "./common";

export interface User {
  idUser: Id;
  username?: string;
  fullName?: string;
  email?: string;
  avatar?: string;
  dateOfBirth?: string;
  gender?: "Male" | "Female" | string;
  photos?: number;
  likes?: number;
}

export interface Friend extends User {
  id?: Id;
  name?: string;
  mutualFriends?: number;
  mutual_friends_count?: number;
  friendRequestSent?: boolean;
}

export interface FriendRequest extends Friend {
  requester_id: Id;
}
```

### 6.3 Post

`src/types/post.ts`:

```ts
import type { Id } from "./common";
import type { User } from "./user";

export interface MediaFileUrl {
  url?: string;
  type?: string;
  name?: string;
}

export interface Post {
  postId?: Id;
  idUser: Id;
  text?: string;
  textColor?: string;
  backgroundColor?: string;
  listFileUrl?: Array<string | MediaFileUrl>;
  comments?: Comment[];
  createdAt?: string | number;
  shares?: number;
  toggle?: boolean;
  sharedPostContent?: SharedPostContent;
}

export interface SharedPostContent {
  text?: string;
  textColor?: string;
  backgroundColor?: string;
  listFileUrl?: Array<string | MediaFileUrl>;
  createdAt?: string | number;
  idUser?: Id;
}

export type GroupedLikes = Record<string, Id[]>;

export interface PostFeedItem {
  post: Post;
  groupedLikes?: GroupedLikes;
  commentCount?: number;
  infoUserList: Record<string, User>;
}

export type PostFeedMap = Record<string, PostFeedItem>;
```

### 6.4 Comment

`src/types/comment.ts`:

```ts
import type { Id } from "./common";
import type { User } from "./user";

export interface Comment {
  id?: Id;
  commentId?: Id;
  postId?: Id;
  idUser?: Id;
  content?: string;
  text?: string;
  media?: string[];
  createdAt?: string | number;
  user?: User;
  replies?: Comment[];
}
```

### 6.5 Notification

`src/types/notification.ts`:

```ts
import type { Id } from "./common";

export interface NotificationItem {
  id?: Id;
  postId?: Id;
  originPostIdUser?: Id;
  idUser?: Id;
  type?: string;
  message?: string;
  createdAt?: string | number;
  read?: boolean;
  [key: string]: unknown;
}
```

### 6.6 Chat

`src/types/chat.ts`:

```ts
import type { Id } from "./common";

export interface ChatFileInfo {
  name: string;
  type: string;
  size: number;
}

export interface ChatMessage {
  id?: Id;
  senderId: Id;
  receiverId?: Id;
  message?: string;
  fileData?: string | null;
  fileInfo?: ChatFileInfo | null;
  timestamp?: number;
  type?: "text" | "file";
  isSender?: boolean;
}

export interface ConversationPartner {
  id: Id;
  user?: string;
  name?: string;
  avatar?: string;
  lastMessage?: string;
  time?: string;
  unread?: number;
}
```

### 6.7 API response

`src/types/api.ts`:

```ts
export interface ApiResponse<T> {
  success?: boolean;
  status?: number | string;
  message?: string;
  data: T;
}

export interface ApiErrorResponse {
  message?: string;
  error?: string;
  status?: number;
}
```

Luu y quan trong: `axiosAPI` hien co response interceptor tra ve `res.data`, nhung code lai co noi goi `response.data`. Khi migrate services, phai xac dinh backend tra ve shape nao:

- Neu backend tra ve `{ data: ... }`, service co the return `ApiResponse<T>`.
- Neu backend tra ve data truc tiep, service nen return `T`.

Khong nen sua dong loat neu chua test runtime.

### 6.8 Socket event

`src/types/socket.ts`:

```ts
import type { Id } from "./common";
import type { NotificationItem } from "./notification";
import type { Post, GroupedLikes } from "./post";
import type { Comment } from "./comment";

export interface ServerToClientEvents {
  notification: (notification: NotificationItem) => void;
  notifications: (payload: { notifications: NotificationItem[] }) => void;
  receiveNewPost: (payload: { post: Post }) => void;
  postShared: (payload: {
    postId: Id;
    shareCount: number;
    success?: boolean;
    error?: string;
    idUserShare?: Id;
  }) => void;
  receiveReaction: (payload: {
    postId: Id;
    groupedLikes: GroupedLikes;
  }) => void;
  receiveComment: (payload: { newComment: Comment }) => void;
  receiveReplyToComment: (payload: { commentId: Id; newReply: Comment }) => void;
  receiveReplyToReply: (payload: { replyId: Id; newReply: Comment }) => void;
  receiveCommentsList: (payload: Comment[]) => void;
  getOnlineUsers: (users: Id[]) => void;
  userConnected: (userId: Id) => void;
  userDisconnected: (userId: Id) => void;
}

export interface ClientToServerEvents {
  authenticate: (userId: Id) => void;
  getNotifications: (payload: { idUser: Id }) => void;
  newPost: (payload: unknown) => void;
  sharePost: (payload: { postId: Id; idUser: Id; shareText: string }) => void;
  newReaction: (payload: { postId: Id; emoji: string; idUser: Id }) => void;
  newComment: (payload: { comment: Comment }) => void;
  replyComment: (payload: unknown) => void;
  replyToReply: (payload: unknown) => void;
  getCommentsAll: (payload: { postId: Id }) => void;
  userConnected: (userId: Id) => void;
  userDisconnected: (userId: Id) => void;
}
```

Output cua phase:

- Co type model dung chung.
- Component va service sau do khong can dung `any` tran lan.

## 7. Phase 3 - Helper an toan cho localStorage

Muc tieu: giam loi runtime va null parsing khi TypeScript strict hon.

Tao:

```text
src/utils/storage.ts
```

De xuat API:

```ts
import type { User } from "../types/user";

export function getStoredUser(): User | null {
  const raw = localStorage.getItem("user");
  if (!raw) return null;

  try {
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
}

export function setStoredUser(user: User): void {
  localStorage.setItem("user", JSON.stringify(user));
}

export function clearStoredUser(): void {
  localStorage.removeItem("user");
}
```

Thay dan cac pattern:

```js
JSON.parse(localStorage.getItem("user"))?.idUser
```

Bang:

```ts
getStoredUser()?.idUser
```

File can thay:

- `HomePageUI`
- `SocialPost`
- `NotificationsUI`
- `FriendsUI`
- `FormCreatePostUI`
- `MessagesUI`
- `ProfileUI`
- `SidebarUI`
- `UserSearchUI`
- `CommentInput`
- `socket`
- `userService`
- `ChatUI`
- `DetailUI`
- `UserInfo`
- `NavCreatePostUI`

Output cua phase:

- Khong con parse localStorage truc tiep o nhieu noi.
- Type `User | null` duoc xu ly ro rang.

## 8. Phase 4 - Migrate services sang TypeScript

Muc tieu: khoa contract voi API, Firebase, Socket.IO va WebRTC.

Thu tu khuyen nghi:

1. `src/config/firebaseConfig.js` -> `firebaseConfig.ts`
2. `src/services/configAxios.js` -> `configAxios.ts`
3. `src/services/socket.js` -> `socket.ts`
4. `src/services/loginService.js` -> `loginService.ts`
5. `src/services/userService.js` -> `userService.ts`
6. `src/services/postService.js` -> `postService.ts`
7. `src/services/ChatService.js` -> `ChatService.ts`
8. `src/services/VideoCallService.js` -> `VideoCallService.ts`

### 8.1 `configAxios.ts`

Can sua/kiem tra:

- Hien tai dung key `header`, dung Axios phai la `headers`.
- Response interceptor dang return `res.data`.
- Phai quyet dinh service return `T` hay `ApiResponse<T>`.

De xuat giai doan dau:

- Giu interceptor de tranh doi runtime qua nhieu.
- Type lai bang generic:

```ts
const axiosAPI = axios.create({
  baseURL: "http://localhost:5000",
  headers: {
    "Content-Type": "application/json",
  },
});
```

### 8.2 `socket.ts`

Can type:

- `Socket<ServerToClientEvents, ClientToServerEvents>`
- `socket` co the `null` trong class.
- `JSON.parse` user bang `getStoredUser()`.

Can sua warning:

- Neu export instance, tao bien ro:

```ts
const socketService = new SocketService();
const socket = socketService.getSocket();
export default socket;
```

### 8.3 `loginService.ts`

Can type:

- `requestOTP(email: string)`
- `getInfoUser(idUser: Id)`
- `verifyOTP(email: string, otp: string, infoDevice: unknown)`
- `changePassword(email: string, otp: string, newPassword: string)`
- `signUp(formData: SignUpPayload)`
- `checkMail(formData: unknown)`
- `login(email: string, password: string, visitorId: string)`
- `getConversationPartner(currentUserId: Id)`

Can kiem tra shape cua `login`:

Trong `HandleLoginController`, code dang dung:

```js
response.data.user
response.data.requires2FA
response.data.active
```

Nhung `loginService.login` lai return `responses.data`. Can type theo shape that cua backend.

### 8.4 `userService.ts`

Can type:

- `getUserProfile(): Promise<User | null>`
- `getOnlineFriends(): Promise<Friend[]>`
- `getFriendRequests(): Promise<FriendRequest[]>`
- `respondToFriendRequest(requesterId: Id, accept: boolean)`
- `getSuggestedFriends(limit?: number): Promise<Friend[]>`
- `sendFriendRequest(userId: Id, requesterId: Id)`
- `getFriendCount(): Promise<{ count: number } | number>`
- `searchUsersByName(fullName: string): Promise<Friend[]>`
- `getFriendsList(idUser: Id): Promise<Friend[]>`

Can xu ly:

- `localStorage` null.
- `JSON.parse` fail.
- `response.data` sau interceptor.

### 8.5 `postService.ts`

Can type:

- `createPost(postData: FormData): Promise<...>`
- `getPosts(): Promise<PostFeedMap | ApiResponse<PostFeedMap> | undefined>`

Can quyet dinh:

- Neu backend tra ve `{ data: PostFeedMap }`, component dung `response.data`.
- Neu service nen return `PostFeedMap`, thi sua component `HomePageUI`.

Giai doan dau nen giu behavior cu, chi type theo shape hien dang dung.

### 8.6 `ChatService.ts`

Can type:

- `generateRoomId(userId1: Id, userId2: Id): string`
- `convertFileToBase64(file: File): Promise<string>`
- `sendMessage(senderId: Id, receiverId: Id, message: string, file?: File | null)`
- `subscribeToChat(userId1: Id, userId2: Id, callback: (messages: ChatMessage[]) => void)`

Firebase snapshot data nen cast co kiem soat.

### 8.7 `VideoCallService.ts`

Can type:

- `peerConnection: RTCPeerConnection | null`
- `localStream: MediaStream | null`
- `remoteStream: MediaStream | null`
- `onRemoteStream: ((stream: MediaStream) => void) | null`
- `pendingCandidates: RTCIceCandidateInit[]`

Can sua:

- Anonymous default export warning.
- Null checks cho `peerConnection`.
- `this.localStream.getTracks().forEach(track => ...)` can dam bao `localStream` khong null.

Output cua phase:

- Toan bo service la `.ts`.
- Khong con loi type trong service.
- Build pass.

## 9. Phase 5 - Migrate controllers, hooks, utils

Thu tu:

1. `src/utils/*.js` -> `.ts`
2. `src/hooks/useFormData.js` -> `useFormData.ts`
3. `src/controller/*.js` -> `.ts`

### 9.1 Utils

Files:

- `dateFormatter.js`
- `loadDateSignUp.js`
- `timeFormat.js`
- `validDataForm.js`

Can type input/output ro rang:

- Date input co the la `string | number | Date`.
- Form validation return boolean hoac object error.

### 9.2 `useFormData.ts`

Nen viet generic:

```ts
function useFormData<T extends Record<string, string>>(dataInitForm: T) {
  const [formData, setFormData] = useState<T>(dataInitForm);

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = event.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  return { formData, handleChange, setFormData };
}
```

Can xem lai `handleSubmitLogin` va `handleSubmitSignUp` trong hook:

- Hien dang import controller truc tiep vao hook.
- Co the giu tam thoi.
- Ve sau nen de UI/controller goi rieng cho ro dependency.

### 9.3 Controllers

Files:

- `HandleLoginController.js`
- `HandleSignUpController.js`
- `VerifyOTPController.js`
- `RequestOTPController.js`
- `ChangePasswordController.js`
- `HandleSetInfo.js`

Can type:

- Form data.
- `navigate` tu `react-router-dom`: `NavigateFunction`.
- Setter: `React.Dispatch<React.SetStateAction<T>>`.
- Firebase error: dung `unknown`, check property truoc khi doc `code/message`.

Output cua phase:

- Hooks/controllers/utils la `.ts`.
- Khong con implicit `any` o lop business logic.

## 10. Phase 6 - Migrate components sang TSX

Muc tieu: chuyen UI sang `.tsx` theo nhom, moi nhom build pass.

### 10.1 Nhom nho, it state

Lam truoc:

- `SuccessMessage.js` -> `SuccessMessage.tsx`
- `RequestOTP.js` -> `RequestOTP.tsx`
- `VerifyOTP.js` -> `VerifyOTP.tsx`
- `ChangePassword.js` -> `ChangePassword.tsx`
- `HeaderUI.js` -> `HeaderUI.tsx`
- `SidebarUI.js` -> `SidebarUI.tsx`
- `NavCreatePostUI.js` -> `NavCreatePostUI.tsx`
- `MessageUI.js` -> `MessageUI.tsx`
- `VideoCall.js` -> `VideoCall.tsx`

Can tao prop interfaces:

```ts
interface VerifyOTPProps {
  otp: string;
  loading: boolean;
  handleInputChange: React.ChangeEventHandler<HTMLInputElement>;
  handleVerifyOtp: React.FormEventHandler<HTMLFormElement> | ((event: React.FormEvent) => void);
}
```

### 10.2 Auth screens

Files:

- `LoginUI.js` -> `LoginUI.tsx`
- `SignUp.js` -> `SignUp.tsx`
- `ForgottenUI.js` -> `ForgottenUI.tsx`

Can type:

- Form data.
- Step state: union type.

```ts
type LoginStep = 1 | 2 | 3 | 4;
```

### 10.3 Friend/search/notification

Files:

- `FriendsUI.js` -> `FriendsUI.tsx`
- `UserSearchUI.js` -> `UserSearchUI.tsx`
- `NotificationsUI.js` -> `NotificationsUI.tsx`
- `NotificationDetailUI.js` -> `NotificationDetailUI.tsx`
- `MessagesUI.js` -> `MessagesUI.tsx`

Can xu ly warnings:

- Bien khong dung.
- Hook dependency thieu.
- `error.response?.data` voi `error` la `unknown`.

### 10.4 Post components

Files:

- `Avatar.jsx` -> `Avatar.tsx`
- `CommentInput.jsx` -> `CommentInput.tsx`
- `CommentList.jsx` -> `CommentList.tsx`
- `EmojiPickerComponent.jsx` -> `EmojiPickerComponent.tsx`
- `MediaPreview.jsx` -> `MediaPreview.tsx`
- `PostContent.jsx` -> `PostContent.tsx`
- `Replies.jsx` -> `Replies.tsx`
- `SubPost.jsx` -> `SubPost.tsx`
- `SocialPost.js` -> `SocialPost.tsx`
- `FormCreatePostUI.js` -> `FormCreatePostUI.tsx`

Can type ky:

- `post`
- `user`
- `groupedLikes`
- `commentCountDefault`
- `setCommentCount`
- `setShowSubPost`
- file upload event
- emoji picker event
- socket payload

Can sua loi logic can than:

- `renderEmoji()` hien co `setEmojiChoose()` ben trong render. TypeScript khong bat loi nay, nhung React pattern nay khong tot. Nen doi sang derived value hoac `useMemo/useEffect`.

### 10.5 Chat UI

Files:

- `ChatUI.js` -> `ChatUI.tsx`
- `ChatForm/UseCurrentUser.js` -> `UseCurrentUser.ts`
- `ChatForm/List/ListUI.js` -> `ListUI.tsx`
- `ChatForm/List/chatList/ChatList.js` -> `ChatList.tsx`
- `ChatForm/List/chatList/addUser/AddUser.js` -> `AddUser.tsx`
- `ChatForm/List/infoUser/UserInfo.js` -> `UserInfo.tsx`
- `ChatForm/Chat/ChatUI.js` -> `ChatUI.tsx`
- `ChatForm/Detail/DetailUI.js` -> `DetailUI.tsx`

Can type:

- `selectedChat`
- Firebase chat message.
- File input.
- Video call props.
- `HTMLVideoElement` refs.

### 10.6 Home/Profile

Lam sau cung:

- `HomePageUI.js` -> `HomePageUI.tsx`
- `ProfileUI.js` -> `ProfileUI.tsx`

Ly do:

- `HomePageUI` noi nhieu services/components voi nhau.
- `ProfileUI` co MUI va inline style nhieu, nen nen convert sang Tailwind rieng sau khi type da on.

Output cua phase:

- Khong con `.js`/`.jsx` trong `src/`, tru cac file co ly do dac biet.
- Build/typecheck pass sau tung nhom.

## 11. Phase 7 - Tailwind cleanup va thay MUI

Muc tieu: UI dung Tailwind nhat quan, CSS it hon, dependency gon hon.

### 11.1 Chuan hoa Tailwind config

Sau khi migrate TSX, config content van giu:

```js
content: ["./src/**/*.{js,jsx,ts,tsx}"]
```

Khi khong con JS/JSX trong `src`, co the doi thanh:

```js
content: ["./src/**/*.{ts,tsx}"]
```

Can them animation vao Tailwind neu muon bo `animations.css`:

```js
theme: {
  extend: {
    keyframes: {
      fadeIn: {
        from: { opacity: "0", transform: "translateY(5px)" },
        to: { opacity: "1", transform: "translateY(0)" },
      },
      slideDown: {
        from: { opacity: "0", transform: "translateY(-10px)" },
        to: { opacity: "1", transform: "translateY(0)" },
      },
    },
    animation: {
      fadeIn: "fadeIn 0.2s ease-out forwards",
      slideDown: "slideDown 0.2s ease-out forwards",
    },
  },
}
```

### 11.2 Giam CSS global

Files hien co:

- `src/index.css`
- `src/App.css`
- `src/styles/confirm-alert-custom.css`
- `src/stylesheet/animations.css`
- `src/stylesheet/socialPost.css`

Xu ly de xuat:

- `index.css`: giu Tailwind directives va body base.
- `App.css`: bo neu chi duplicate scrollbar hide; dung plugin `tailwind-scrollbar-hide`.
- `confirm-alert-custom.css`: giu neu con dung `react-confirm-alert`, hoac chuyen sang component modal Tailwind.
- `animations.css`: chuyen vao `tailwind.config.js`.
- `socialPost.css`: convert `.sub-post` va `.reset-ml` sang Tailwind class.

### 11.3 Convert `ProfileUI` tu MUI sang Tailwind

Component MUI hien dung:

- `Container`
- `Box`
- `Button`
- `Card`
- `CardContent`
- `Grid`
- `IconButton`
- `Tab`
- `Tabs`
- `TextareaAutosize`
- `Typography`
- `Avatar`

Mapping sang Tailwind:

- `Container` -> `main className="mx-auto max-w-6xl px-4"`
- `Box` -> `div`
- `Grid` -> `div className="grid grid-cols-1 gap-6 md:grid-cols-12"`
- `Card` -> `section className="rounded-lg bg-white p-4 shadow"`
- `Button` -> `button className="inline-flex items-center gap-2 ..."`
- `Tabs` -> group button with active state
- `Avatar` -> `img className="h-40 w-40 rounded-full border-4 border-white object-cover"`
- `TextareaAutosize` -> `textarea`

Icon replacement:

- Prefer `lucide-react` neu icon co san.
- Neu muon giam dependency, dung mot icon library chinh.

Sau khi `ProfileUI` khong con import MUI:

- Kiem tra `rg "@mui|@material-tailwind" src`.
- Neu khong con dung, go:

```bash
npm uninstall @mui/material @mui/icons-material @emotion/react @emotion/styled @material-tailwind/react
```

Chi go dependency sau khi build pass.

### 11.4 Inline styles

Loai inline styles tinh:

- Layout
- Spacing
- Border
- Shadow
- Font

Giu inline styles dong:

- `textColor`
- `backgroundColor`
- Kich thuoc media neu den tu runtime va khong co class co dinh phu hop

Lua chon tot hon cho dynamic post style:

```tsx
<div
  style={{
    "--post-text-color": post.textColor,
    "--post-bg-color": post.backgroundColor,
  } as React.CSSProperties}
  className="rounded-lg bg-[var(--post-bg-color)] text-[var(--post-text-color)]"
>
```

Output cua phase:

- UI nhat quan voi Tailwind.
- CSS global giam.
- Co the go MUI neu het dung.

## 12. Phase 8 - Sua warnings va tang strictness

Muc tieu: build sach hon va TypeScript co gia tri that.

### 12.1 Sua ESLint warning

Danh sach can xu ly:

- Xoa import/bien khong dung.
- Sua `useEffect` dependency.
- Neu dependency gay loop, tach function bang `useCallback`.
- Sua anonymous default export.

### 12.2 Tang TypeScript strictness theo bac

Sau khi toan bo source da sang TS/TSX:

1. Bat `noImplicitAny`.
2. Sua tat ca implicit any.
3. Bat `strictNullChecks`.
4. Sua null/undefined paths.
5. Bat `strict`.

Khong nen bat `strict` ngay tu dau vi se lam migration bi ngap loi.

### 12.3 Giam `any`

Cho phep tam thoi:

- `unknown` cho response chua ro shape.
- `Record<string, unknown>` cho payload socket chua type xong.

Khong nen de lau:

- `any`
- `as any`
- `// @ts-ignore`

Neu bat buoc can bypass, phai co comment ngan noi ly do.

Output cua phase:

- `npm run typecheck` pass.
- ESLint warning giam ve 0 hoac chi con warning duoc chap nhan.

## 13. Phase 9 - Test va manual QA

Muc tieu: dam bao migration khong lam vo workflow chinh.

### 13.1 Cap nhat test

Thay `App.test.tsx` test mau bang smoke tests that:

- Render route `/login`.
- Co input email/password.
- Co link signup.
- Co route `/signup`.
- Neu mock localStorage user, route `/homepage` render loading/login guard dung.

Can mock:

- `socket.io-client`
- Firebase
- Axios services
- `localStorage`

### 13.2 Manual QA routes

Can chay app:

```bash
npm start
```

Kiem tra:

- `/login`
- `/signup`
- `/forgotten`
- `/homepage`
- `/profile`

Neu backend local `http://localhost:5000` khong chay, can QA offline nhung phai ghi ro nhung flow chua test duoc.

### 13.3 Manual QA workflow

Can test:

- Login thanh cong.
- Login sai thong tin.
- Signup.
- OTP flow.
- Tao post text.
- Tao post co media.
- Like/reaction.
- Comment/reply.
- Share post.
- Notification realtime.
- Friend search.
- Send friend request.
- Chat message text.
- Chat message file.
- Video call start/end.
- Profile view.

Output cua phase:

- Test suite phan anh ung dung that.
- Manual QA checklist co ket qua.

## 14. Phase 10 - Cleanup dependency

Muc tieu: package gon sau khi migrate.

Sau khi `rg` xac nhan khong con import, go dependency khong dung.

Kiem tra:

```bash
rg "@mui|@material-tailwind|styled-components|scss|sass|react-icons|heroicons|tailgrids" src
```

Can can than:

- Chi go icon library neu khong con import.
- Chi go `sass`, `sass-loader`, `scss` neu khong co file SCSS/Sass va build khong can.
- Chi go MUI sau khi `ProfileUI` da convert xong.

Lenh mau:

```bash
npm uninstall @mui/material @mui/icons-material @emotion/react @emotion/styled @material-tailwind/react
```

Sau moi lan uninstall:

```bash
npm run build
npm run typecheck
```

Output cua phase:

- `package.json` va `package-lock.json` sach hon.
- Khong con dependency UI cu neu da thay bang Tailwind.

## 15. Thu tu commit de xuat

1. `chore: fix tailwind config and add migration baseline`
2. `chore: add typescript configuration`
3. `types: add shared domain types`
4. `refactor: add typed local storage helpers`
5. `refactor: migrate services to typescript`
6. `refactor: migrate controllers hooks and utils to typescript`
7. `refactor: migrate auth and shared components to tsx`
8. `refactor: migrate post components to tsx`
9. `refactor: migrate chat components to tsx`
10. `refactor: migrate home and profile pages to tsx`
11. `style: replace mui profile ui with tailwind`
12. `test: replace cra sample test with app smoke tests`
13. `chore: remove unused dependencies`
14. `chore: enable stricter typescript checks`

## 16. File rename checklist

### Root src

- [ ] `src/index.js` -> `src/index.tsx`
- [ ] `src/App.js` -> `src/App.tsx`
- [ ] `src/App.test.js` -> `src/App.test.tsx`
- [ ] `src/reportWebVitals.js` -> `src/reportWebVitals.ts`
- [ ] `src/setupTests.js` -> `src/setupTests.ts`

### Config

- [ ] `src/config/firebaseConfig.js` -> `src/config/firebaseConfig.ts`

### Services

- [ ] `src/services/configAxios.js` -> `src/services/configAxios.ts`
- [ ] `src/services/loginService.js` -> `src/services/loginService.ts`
- [ ] `src/services/userService.js` -> `src/services/userService.ts`
- [ ] `src/services/postService.js` -> `src/services/postService.ts`
- [ ] `src/services/socket.js` -> `src/services/socket.ts`
- [ ] `src/services/ChatService.js` -> `src/services/ChatService.ts`
- [ ] `src/services/VideoCallService.js` -> `src/services/VideoCallService.ts`

### Controllers

- [ ] `src/controller/HandleLoginController.js` -> `src/controller/HandleLoginController.ts`
- [ ] `src/controller/HandleSignUpController.js` -> `src/controller/HandleSignUpController.ts`
- [ ] `src/controller/VerifyOTPController.js` -> `src/controller/VerifyOTPController.ts`
- [ ] `src/controller/RequestOTPController.js` -> `src/controller/RequestOTPController.ts`
- [ ] `src/controller/ChangePasswordController.js` -> `src/controller/ChangePasswordController.ts`
- [ ] `src/controller/HandleSetInfo.js` -> `src/controller/HandleSetInfo.ts`

### Hooks/utils/assets

- [ ] `src/hooks/useFormData.js` -> `src/hooks/useFormData.ts`
- [ ] `src/utils/dateFormatter.js` -> `src/utils/dateFormatter.ts`
- [ ] `src/utils/loadDateSignUp.js` -> `src/utils/loadDateSignUp.ts`
- [ ] `src/utils/timeFormat.js` -> `src/utils/timeFormat.ts`
- [ ] `src/utils/validDataForm.js` -> `src/utils/validDataForm.ts`
- [ ] `src/assets/imgs/index.js` -> `src/assets/imgs/index.ts`

### UI components

- [ ] `src/components/VideoCall.js` -> `src/components/VideoCall.tsx`
- [ ] `src/components/ui/ChangePassword.js` -> `src/components/ui/ChangePassword.tsx`
- [ ] `src/components/ui/ChatUI.js` -> `src/components/ui/ChatUI.tsx`
- [ ] `src/components/ui/ForgottenUI.js` -> `src/components/ui/ForgottenUI.tsx`
- [ ] `src/components/ui/FormCreatePostUI.js` -> `src/components/ui/FormCreatePostUI.tsx`
- [ ] `src/components/ui/FriendsUI.js` -> `src/components/ui/FriendsUI.tsx`
- [ ] `src/components/ui/HeaderUI.js` -> `src/components/ui/HeaderUI.tsx`
- [ ] `src/components/ui/HomePageUI.js` -> `src/components/ui/HomePageUI.tsx`
- [ ] `src/components/ui/LoginUI.js` -> `src/components/ui/LoginUI.tsx`
- [ ] `src/components/ui/MessagesUI.js` -> `src/components/ui/MessagesUI.tsx`
- [ ] `src/components/ui/MessageUI.js` -> `src/components/ui/MessageUI.tsx`
- [ ] `src/components/ui/NavCreatePostUI.js` -> `src/components/ui/NavCreatePostUI.tsx`
- [ ] `src/components/ui/NotificationDetailUI.js` -> `src/components/ui/NotificationDetailUI.tsx`
- [ ] `src/components/ui/NotificationsUI.js` -> `src/components/ui/NotificationsUI.tsx`
- [ ] `src/components/ui/ProfileUI.js` -> `src/components/ui/ProfileUI.tsx`
- [ ] `src/components/ui/RequestOTP.js` -> `src/components/ui/RequestOTP.tsx`
- [ ] `src/components/ui/SidebarUI.js` -> `src/components/ui/SidebarUI.tsx`
- [ ] `src/components/ui/SignUp.js` -> `src/components/ui/SignUp.tsx`
- [ ] `src/components/ui/SocialPost.js` -> `src/components/ui/SocialPost.tsx`
- [ ] `src/components/ui/SuccessMessage.js` -> `src/components/ui/SuccessMessage.tsx`
- [ ] `src/components/ui/UserSearchUI.js` -> `src/components/ui/UserSearchUI.tsx`
- [ ] `src/components/ui/VerifyOTP.js` -> `src/components/ui/VerifyOTP.tsx`

### Post components

- [ ] `src/components/ui/postComponents/Avatar.jsx` -> `src/components/ui/postComponents/Avatar.tsx`
- [ ] `src/components/ui/postComponents/CommentInput.jsx` -> `src/components/ui/postComponents/CommentInput.tsx`
- [ ] `src/components/ui/postComponents/CommentList.jsx` -> `src/components/ui/postComponents/CommentList.tsx`
- [ ] `src/components/ui/postComponents/EmojiPickerComponent.jsx` -> `src/components/ui/postComponents/EmojiPickerComponent.tsx`
- [ ] `src/components/ui/postComponents/MediaPreview.jsx` -> `src/components/ui/postComponents/MediaPreview.tsx`
- [ ] `src/components/ui/postComponents/PostContent.jsx` -> `src/components/ui/postComponents/PostContent.tsx`
- [ ] `src/components/ui/postComponents/Replies.jsx` -> `src/components/ui/postComponents/Replies.tsx`
- [ ] `src/components/ui/postComponents/SubPost.jsx` -> `src/components/ui/postComponents/SubPost.tsx`

### ChatForm

- [ ] `src/components/ui/ChatForm/UseCurrentUser.js` -> `src/components/ui/ChatForm/UseCurrentUser.ts`
- [ ] `src/components/ui/ChatForm/List/ListUI.js` -> `src/components/ui/ChatForm/List/ListUI.tsx`
- [ ] `src/components/ui/ChatForm/List/chatList/ChatList.js` -> `src/components/ui/ChatForm/List/chatList/ChatList.tsx`
- [ ] `src/components/ui/ChatForm/List/chatList/addUser/AddUser.js` -> `src/components/ui/ChatForm/List/chatList/addUser/AddUser.tsx`
- [ ] `src/components/ui/ChatForm/List/infoUser/UserInfo.js` -> `src/components/ui/ChatForm/List/infoUser/UserInfo.tsx`
- [ ] `src/components/ui/ChatForm/Chat/ChatUI.js` -> `src/components/ui/ChatForm/Chat/ChatUI.tsx`
- [ ] `src/components/ui/ChatForm/Detail/DetailUI.js` -> `src/components/ui/ChatForm/Detail/DetailUI.tsx`

## 17. Rui ro va cach xu ly

### 17.1 Axios response shape

Rui ro:

- `axiosAPI` interceptor return `res.data`.
- Nhieu service/component van doc `response.data`.
- Neu sua sai se vo data flow.

Cach xu ly:

- Type theo shape hien dang dung truoc.
- Log/kiem tra response backend that.
- Sau do moi normalize return type.

### 17.2 localStorage user null

Rui ro:

- `JSON.parse(localStorage.getItem("user"))` se loi neu null.
- TypeScript se bat loi khi strict hon.

Cach xu ly:

- Tao `getStoredUser`.
- Moi component phai handle `User | null`.

### 17.3 Socket listener va stale closure

Rui ro:

- `useEffect` thieu dependency.
- `socket.off(event)` khong truyen handler co the remove nham listener.

Cach xu ly:

- Dinh nghia handler on dinh.
- Cleanup dung handler.
- Type event payload.

### 17.4 Firebase snapshot data unknown

Rui ro:

- `snapshot.val()` khong co type chac chan.

Cach xu ly:

- Cast co kiem soat sang interface.
- Validate field quan trong neu can.

### 17.5 WebRTC null state

Rui ro:

- `peerConnection`, `localStream`, `remoteStream` co the null.

Cach xu ly:

- Type null ro rang.
- Check truoc khi goi method.
- Export singleton co ten de het warning.

### 17.6 MUI sang Tailwind

Rui ro:

- `ProfileUI` dung nhieu layout `sx`; convert nhanh co the vo layout.

Cach xu ly:

- Convert sau khi TS da pass.
- Chup/kiem tra visual truoc sau.
- Mapping tung block: cover, profile info, tabs, intro card, create post card.

### 17.7 Encoding tieng Viet

Rui ro:

- Sua encoding sai co the lam hong toan bo chuoi UI.

Cach xu ly:

- Khong sua cung luc voi rename neu diff qua lon.
- Chon mot chien luoc rieng: xac dinh encoding goc, convert file, sau do QA UI.

## 18. Acceptance criteria

Migration duoc xem la xong khi:

- [ ] Khong con file `.js`/`.jsx` trong `src/` tru file co ly do dac biet.
- [ ] `npm run typecheck` pass.
- [ ] `npm run build` pass.
- [ ] Test pass hoac co ly do ro neu mot test can backend/external service.
- [ ] `tailwind.config.js` khong con duplicate key.
- [ ] `ProfileUI` khong con phu thuoc MUI neu muc tieu la Tailwind toan bo.
- [ ] `rg "@mui|@material-tailwind" src` khong tra ve ket qua neu da go MUI.
- [ ] CSS global da duoc rut gon.
- [ ] Cac flow chinh da QA thu cong.
- [ ] Khong con warning ESLint nghiem trong.
- [ ] Type model dung chung nam trong `src/types`.
- [ ] LocalStorage user duoc doc qua helper an toan.

## 19. Lenh kiem tra nhanh sau moi phase

```bash
npm run typecheck
npm run build
npm test -- --watchAll=false
```

Kiem tra file JS/JSX con lai:

```bash
Get-ChildItem -Path src -Recurse -Include *.js,*.jsx
```

Kiem tra import MUI:

```bash
rg "@mui|@material-tailwind" src
```

Kiem tra CSS con dung:

```bash
rg "sub-post|reset-ml|animate-fadeIn|animate-slideDown|scrollbar-hide" src
```

Kiem tra localStorage parse truc tiep:

```bash
rg "JSON\\.parse\\(localStorage|getItem\\(\"user\"\\)" src
```

## 20. De xuat cach thuc hien

Nen chia migration thanh nhieu dot nho:

1. Dot 1: Setup TypeScript + Tailwind config + base types.
2. Dot 2: Services/controllers/hooks/utils.
3. Dot 3: Auth + shared UI.
4. Dot 4: Post/feed.
5. Dot 5: Chat/video call.
6. Dot 6: Profile Tailwind + MUI removal.
7. Dot 7: Test, strictness, cleanup dependency.

Khong nen lam tat ca trong mot commit vi diff se rat lon va kho debug.
