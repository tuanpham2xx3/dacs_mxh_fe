import { useEffect, useState } from "react";
import type { Id } from "../../../types";
import { getStoredUser } from "../../../utils/storage";

const UseCurrentUser = () => {
  const [currentUser, setCurrentUser] = useState<Id | null>(() => {
    return getStoredUser()?.idUser ?? null;
  });

  useEffect(() => {
    const handleStorageChange = () => {
      setCurrentUser(getStoredUser()?.idUser ?? null);
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  return currentUser;
};

export default UseCurrentUser;
