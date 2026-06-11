const formatDate = (timestamp: string | number | Date): string => {
  if (!timestamp) return "Ng\u00e0y kh\u00f4ng h\u1ee3p l\u1ec7";

  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return "Ng\u00e0y kh\u00f4ng h\u1ee3p l\u1ec7";

  const hours = date.getHours();
  const minutes = date.getMinutes();
  const ampm = date.getHours() <= 12 ? "AM" : "PM";

  return ` ${hours % 12 || 12}:${
    minutes < 10 ? "0" : ""
  }${minutes}  ${ampm} ${date.getDate()}-${
    date.getMonth() + 1
  }-${date.getFullYear()}`;
};

export default formatDate;
