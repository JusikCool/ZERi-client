import { useState } from "react";
import toast from "react-hot-toast";
import { deleteMe } from "../../apis/modules/meApi";
import { ApiClientError } from "../../apis/error";
import { clearAllTokens } from "../../apis/auth";
import { useAuthStore } from "../../stores/authStore";

export function useDeleteMe() {
  const clearUser = useAuthStore((s) => s.clearUser);
  const [loading, setLoading] = useState(false);

  async function deleteAccount() {
    setLoading(true);
    try {
      await deleteMe();
      clearAllTokens();
      clearUser();
    } catch (err) {
      toast.error(err instanceof ApiClientError ? err.message : "회원 탈퇴에 실패했어요.");
    } finally {
      setLoading(false);
    }
  }

  return { deleteAccount, loading };
}
