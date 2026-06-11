export const formatTimestamp = (timestamp: string | number | Date): string => {
  if (!timestamp) return "";

  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return "";

  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
  const diffInMinutes = Math.floor(diffInSeconds / 60);
  const diffInHours = Math.floor(diffInMinutes / 60);
  const diffInDays = Math.floor(diffInHours / 24);

  const hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const timeStr = `${hours}:${minutes}`;

  const day = date.getDate();
  const month = date.getMonth() + 1;
  const year = date.getFullYear();
  const dateStr = `${day} th\u00e1ng ${month}, ${year}`;

  const weekdays = [
    "Ch\u1ee7 Nh\u1eadt",
    "Th\u1ee9 Hai",
    "Th\u1ee9 Ba",
    "Th\u1ee9 T\u01b0",
    "Th\u1ee9 N\u0103m",
    "Th\u1ee9 S\u00e1u",
    "Th\u1ee9 B\u1ea3y",
  ];
  const weekday = weekdays[date.getDay()];

  if (diffInSeconds < 60) {
    return `V\u1eeba xong (${timeStr})`;
  }

  if (diffInMinutes < 60) {
    return `${diffInMinutes} ph\u00fat tr\u01b0\u1edbc (${timeStr})`;
  }

  if (diffInHours < 24) {
    return `${diffInHours} gi\u1edd tr\u01b0\u1edbc (${timeStr})`;
  }

  if (date.toDateString() === now.toDateString()) {
    return `H\u00f4m nay l\u00fac ${timeStr}`;
  }

  if (new Date(now.getTime() - 86400000).toDateString() === date.toDateString()) {
    return `H\u00f4m qua l\u00fac ${timeStr}`;
  }

  if (diffInDays < 7) {
    return `${weekday} l\u00fac ${timeStr}`;
  }

  return `${weekday}, ${dateStr} l\u00fac ${timeStr}`;
};
