import { useState } from "react";
import { motion } from "framer-motion";
import { ChevronLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../../stores/authStore";
import { usePatchMe } from "../../hooks/my/usePatchMe";
import { useDeleteMe } from "../../hooks/my/useDeleteMe";

const sectionVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] },
  },
};

function ProfileSettingsPage() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const { updateName, updatePassword, loadingName, loadingPassword } = usePatchMe();
  const { deleteAccount, loading: loadingDelete } = useDeleteMe();

  const [name, setName] = useState(user?.name ?? "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);

  async function handleNameSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    await updateName({ name: name.trim() });
  }

  async function handlePasswordSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!currentPassword || !newPassword) return;
    await updatePassword({ current_password: currentPassword, new_password: newPassword });
    setCurrentPassword("");
    setNewPassword("");
  }

  return (
    <div className="mx-auto min-h-dvh w-full max-w-107.5 bg-[#f2f4f6] px-4 pb-12 pt-6 text-slate-900">
      <div className="mb-5 flex items-center gap-2">
        <button
          type="button"
          aria-label="뒤로 가기"
          onClick={() => navigate(-1)}
          className="flex h-9 w-9 items-center justify-center rounded-full transition-colors active:bg-slate-100"
        >
          <ChevronLeft size={22} strokeWidth={1.8} className="text-slate-600" />
        </button>
        <h1 className="text-[20px] font-bold tracking-tight">계정 설정</h1>
      </div>

      <motion.div
        className="space-y-3"
        initial="hidden"
        animate="visible"
        variants={{ visible: { transition: { staggerChildren: 0.08 } } }}
      >
        <motion.section
          variants={sectionVariants}
          className="overflow-hidden rounded-[20px] bg-white shadow-[0_8px_24px_rgba(15,23,42,0.03)]"
        >
          <form onSubmit={handleNameSubmit}>
            <div className="px-5 pb-4 pt-5">
              <p className="mb-3 text-[13px] font-semibold text-slate-500">이름</p>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="이름 입력"
                maxLength={50}
                className="w-full rounded-xl bg-slate-50 px-4 py-3 text-[14px] text-slate-900 outline-none ring-1 ring-slate-200 transition focus:ring-blue-400"
              />
            </div>
            <div className="border-t border-slate-100 px-5 py-3.5">
              <button
                type="submit"
                disabled={loadingName || !name.trim()}
                className="w-full rounded-xl bg-blue-500 py-3 text-[14px] font-semibold text-white transition active:bg-blue-600 disabled:opacity-40"
              >
                {loadingName ? "저장 중..." : "이름 저장"}
              </button>
            </div>
          </form>
        </motion.section>

        <motion.section
          variants={sectionVariants}
          className="overflow-hidden rounded-[20px] bg-white shadow-[0_8px_24px_rgba(15,23,42,0.03)]"
        >
          <form onSubmit={handlePasswordSubmit}>
            <div className="space-y-2.5 px-5 pb-4 pt-5">
              <p className="mb-1 text-[13px] font-semibold text-slate-500">비밀번호 변경</p>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="현재 비밀번호"
                autoComplete="current-password"
                className="w-full rounded-xl bg-slate-50 px-4 py-3 text-[14px] text-slate-900 outline-none ring-1 ring-slate-200 transition focus:ring-blue-400"
              />
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="새 비밀번호 (8자 이상)"
                autoComplete="new-password"
                minLength={8}
                maxLength={128}
                className="w-full rounded-xl bg-slate-50 px-4 py-3 text-[14px] text-slate-900 outline-none ring-1 ring-slate-200 transition focus:ring-blue-400"
              />
            </div>
            <div className="border-t border-slate-100 px-5 py-3.5">
              <button
                type="submit"
                disabled={loadingPassword || !currentPassword || !newPassword}
                className="w-full rounded-xl bg-blue-500 py-3 text-[14px] font-semibold text-white transition active:bg-blue-600 disabled:opacity-40"
              >
                {loadingPassword ? "변경 중..." : "비밀번호 변경"}
              </button>
            </div>
          </form>
        </motion.section>

        <motion.section variants={sectionVariants} className="pt-2">
          {confirmDelete ? (
            <div className="overflow-hidden rounded-[20px] bg-rose-50 shadow-[0_8px_24px_rgba(15,23,42,0.03)]">
              <div className="px-5 py-4">
                <p className="text-[14px] font-semibold text-rose-600">정말 탈퇴하시겠어요?</p>
                <p className="mt-1 text-[12px] text-rose-400">
                  계정과 모든 데이터가 삭제되며 복구할 수 없어요.
                </p>
              </div>
              <div className="flex gap-2 border-t border-rose-100 px-5 py-3.5">
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="flex-1 rounded-xl bg-white py-3 text-[14px] font-semibold text-slate-600 transition active:bg-slate-50"
                >
                  취소
                </button>
                <button
                  type="button"
                  onClick={deleteAccount}
                  disabled={loadingDelete}
                  className="flex-1 rounded-xl bg-rose-500 py-3 text-[14px] font-semibold text-white transition active:bg-rose-600 disabled:opacity-40"
                >
                  {loadingDelete ? "처리 중..." : "탈퇴하기"}
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="w-full py-2 text-[13px] text-slate-400 underline-offset-2 transition hover:text-rose-400"
            >
              회원 탈퇴
            </button>
          )}
        </motion.section>
      </motion.div>
    </div>
  );
}

export default ProfileSettingsPage;
