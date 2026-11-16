import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { toast } from "sonner";

import {
  deleteAvatar,
  getAvatarErrorMessage,
  uploadAvatar,
} from "../../api/auth";
import { useAuth } from "../../hooks/useAuth";

const AVATAR_MAX_BYTES = 5 * 1024 * 1024;
const AVATAR_ALLOWED_TYPES = ["image/jpeg", "image/png"];
const AVATAR_MAX_DIMENSION = 4096;
const AVATAR_MAX_PIXELS = 4_000_000;

const getImageDimensions = (
  file: File,
): Promise<{ width: number; height: number }> =>
  new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();

    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve({ width: image.naturalWidth, height: image.naturalHeight });
    };

    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("image decode failed"));
    };

    image.src = url;
  });

export const useProfileAvatar = () => {
  const { user, setUser } = useAuth();
  const [avatarOverride, setAvatarOverride] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!avatarOverride?.startsWith("blob:")) return;

    return () => URL.revokeObjectURL(avatarOverride);
  }, [avatarOverride]);

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;

    if (!AVATAR_ALLOWED_TYPES.includes(file.type)) {
      toast.error("Поддерживаются только изображения JPEG или PNG");
      input.value = "";
      return;
    }

    if (file.size > AVATAR_MAX_BYTES) {
      toast.error("Файл больше 5 МБ. Выберите изображение меньше.");
      input.value = "";
      return;
    }

    let dimensions: { width: number; height: number };

    try {
      dimensions = await getImageDimensions(file);
    } catch {
      toast.error("Не удалось прочитать изображение. Выберите JPEG или PNG.");
      input.value = "";
      return;
    }

    if (
      dimensions.width > AVATAR_MAX_DIMENSION ||
      dimensions.height > AVATAR_MAX_DIMENSION ||
      dimensions.width * dimensions.height > AVATAR_MAX_PIXELS
    ) {
      toast.error(
        "Изображение слишком большое. Максимум 4096×4096 и 4 млн пикселей.",
      );
      input.value = "";
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    setAvatarOverride(previewUrl);

    const toastId = toast.loading("Загружаем фото…");

    try {
      const avatarUrl = await uploadAvatar(file);

      setAvatarOverride(avatarUrl);
      if (user) {
        setUser({ ...user, avatar_url: avatarUrl });
      }
      toast.success("Фото обновлено", { id: toastId });
    } catch (error) {
      setAvatarOverride(null);
      toast.error(getAvatarErrorMessage(error), { id: toastId });
    } finally {
      input.value = "";
    }
  };

  const handleDeleteAvatar = async () => {
    const toastId = toast.loading("Удаляем фото…");

    try {
      await deleteAvatar();
      setAvatarOverride(null);

      if (user) {
        setUser({ ...user, avatar_url: undefined });
      }

      toast.success("Фото удалено", { id: toastId });
    } catch (error) {
      toast.error(getAvatarErrorMessage(error), { id: toastId });
    }
  };

  return {
    avatarOverride,
    fileInputRef,
    handleFileChange,
    handleDeleteAvatar,
  };
};
