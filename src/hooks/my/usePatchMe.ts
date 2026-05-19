import { useState } from "react";
import toast from "react-hot-toast";
import { patchMe } from "../../apis/modules/meApi";
import { ApiClientError } from "../../apis/error";
import { useAuthStore } from "../../stores/authStore";

type PatchNamePayload = { name: string };
type PatchPasswordPayload = { current_password: string; new_password: string };

export function usePatchMe() {
  const setUser = useAuthStore((s) => s.setUser);
  const [loadingName, setLoadingName] = useState(false);
  const [loadingPassword, setLoadingPassword] = useState(false);

  async function updateName({ name }: PatchNamePayload) {
    setLoadingName(true);
    try {
      const user = await patchMe({ name });
      setUser(user);
      toast.success("이름이 변경되었어요.");
    } catch (err) {
      toast.error(err instanceof ApiClientError ? err.message : "이름 변경에 실패했어요.");
    } finally {
      setLoadingName(false);
    }
  }

  async function updatePassword({ current_password, new_password }: PatchPasswordPayload) {
    setLoadingPassword(true);
    try {
      await patchMe({ current_password, new_password });
      toast.success("비밀번호가 변경되었어요.");
    } catch (err) {
      toast.error(err instanceof ApiClientError ? err.message : "비밀번호 변경에 실패했어요.");
    } finally {
      setLoadingPassword(false);
    }
  }

  return { updateName, updatePassword, loadingName, loadingPassword };
}
