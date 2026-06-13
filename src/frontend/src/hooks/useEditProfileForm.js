import { useEffect, useRef, useState } from "react";
import { ROUTES } from "@/config/routes";
import { useTranslation } from "react-i18next";
import { getMe, patchMe, patchMeAvatar } from "@/services/user";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/gif"];

const toDateInputValue = (value) => {
  if (!value)
    return "";
  if (typeof value === "string") {
    if (value.includes("T"))
      return value.split("T")[0];
    return value;
  }
  if (value instanceof Date)
    return value.toISOString().split("T")[0];
  return "";
};

export function useEditProfileForm({ user, login, navigate }) {
  const avatarInputRef = useRef(null);
  const { t } = useTranslation();

  const [form, setForm] = useState({
    firstName: user?.firstName || "",
    username: user?.username || "",
    lastName: user?.lastName || "",
    birthDate: toDateInputValue(user?.birthDate),
    bio: user?.bio || "",
  });

  const [avatarPreview, setAvatarPreview] = useState(user?.avatarUrl || "");
  const [selectedAvatarFile, setSelectedAvatarFile] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm({
      firstName: user?.firstName || "",
      username: user?.username || "",
      lastName: user?.lastName || "",
      birthDate: toDateInputValue(user?.birthDate),
      bio: user?.bio || "",
    });

    setAvatarPreview(user?.avatarUrl || "");
  }, [user]);

  useEffect(() => {
    return () => {
      if (avatarPreview.startsWith("blob:")) {
        URL.revokeObjectURL(avatarPreview);
      }
    };
  }, [avatarPreview]);

  const openAvatarPicker = () => {
    avatarInputRef.current?.click();
  };

  const handleFieldChange = (fieldName) => (event) => {
    let value = event.target.value;
    if (/^\s+$/.test(value)) {
      value = "";
    }
    setForm((prev) => ({ ...prev, [fieldName]: value }));
  };

  const handleAvatarFileChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    const isValidImage = ALLOWED_IMAGE_TYPES.includes(file.type);
    const isValidSize = file.size <= MAX_IMAGE_SIZE;

    if (!isValidImage || !isValidSize) {
      setError(t("profile.edit.errors.invalidImage"));
      return;
    }

    if (avatarPreview.startsWith("blob:")) {
      URL.revokeObjectURL(avatarPreview);
    }

    const objectUrl = URL.createObjectURL(file);
    setAvatarPreview(objectUrl);
    setSelectedAvatarFile(file);
    setError("");
  };

  const handleCancel = () => {
    navigate(ROUTES.PROFILE);
  };

  const getErrorMessage = (err) => {
    const errorCode = err?.response?.data?.code || err?.data?.code;

    if (errorCode === "USERNAME_ALREADY_IN_USE") {
      return t("profile.edit.errors.usernameTaken");
    }

    const backendMessage =
      err?.response?.data?.message ||
      err?.data?.message ||
      err?.message;

    if (Array.isArray(backendMessage)) {
      // return backendMessage[0];
      return t("error.occurred");
    }

    if (typeof backendMessage === "string") {
      // return backendMessage;
      return t("error.occurred");
    }

    return t("error.occurred");
  };

  function validateMinLength(cleaned, t) {
    const fieldsToValidate = {
      firstName: t("profile.edit.form.firstName.label"),
      lastName: t("profile.edit.form.lastName.label"),
      username: t("profile.edit.form.username.label"),
      bio: t("profile.edit.form.biography.label"),
    };

    const invalidFields = [];

    for (const key in fieldsToValidate) {
      const value = cleaned[key];

      if (!value || value.trim().length < 2) {
        invalidFields.push(fieldsToValidate[key]);
      }
    }

    if (invalidFields.length > 0) {
      return t("profile.edit.errors.minLength", {
        fields: invalidFields.join(", "),
        min: 2,
      });
    }

    return null;
  }

  function validateMaxLength(cleaned, t) {
    const fieldsToValidate = {
      firstName: t("profile.edit.form.firstName.label"),
      lastName: t("profile.edit.form.lastName.label"),
      username: t("profile.edit.form.username.label"),
      bio: t("profile.edit.form.biography.label"),
    };

    const invalidFields = [];

    for (const key in fieldsToValidate) {
      const value = cleaned[key];

      if (value && value.trim().length > 20) {
        invalidFields.push(fieldsToValidate[key]);
      }
    }

    if (invalidFields.length > 0) {
      return t("profile.edit.errors.maxLength", {
        fields: invalidFields.join(", "),
        max: 20,
      });
    }

    return null;
  }

  function validateBirthDate(cleaned, t) {
    if (!cleaned.birthDate) return null;

    const birth = cleaned.birthDate.split("T")[0]; // YYYY-MM-DD
    const today = new Date().toISOString().split("T")[0];

    const minDateObj = new Date();
    minDateObj.setFullYear(minDateObj.getFullYear() - 100);
    const minDate = minDateObj.toISOString().split("T")[0];

    if (birth > today) {
      return t("profile.edit.errors.invalidBirthDate.Future");
    }

    if (birth < minDate) {
      return t("profile.edit.errors.invalidBirthDate.TooOld");
    }

    return null;
  }

  const handleSave = async () => {
    setError("");
    try {
      setSaving(true);
      const cleaned = {
        username: form.username.trim() || null,
        firstName: form.firstName.trim() || null,
        lastName: form.lastName.trim() || null,
        bio: form.bio.trim() || null,
        birthDate: form.birthDate
          ? new Date(`${form.birthDate}T00:00:00.000Z`).toISOString()
          : null,
      };

      const errors = [];
      const minLengthError = validateMinLength(cleaned, t);
      if (minLengthError) errors.push(minLengthError);
      const maxLengthError = validateMaxLength(cleaned, t);
      if (maxLengthError) errors.push(maxLengthError);
      const birthDateError = validateBirthDate(cleaned, t);
      if (birthDateError) errors.push(birthDateError);

      if (errors.length > 0) {
        setError(errors.join(" • "));
        setSaving(false);
        return;
      }

      const token = localStorage.getItem("token");
      await patchMe(token ?? undefined, cleaned);

      if (selectedAvatarFile) {
        await patchMeAvatar(token ?? undefined, selectedAvatarFile);
      }

      const updatedUser = await getMe(token ?? undefined);
      login(updatedUser, token || "");
      navigate(ROUTES.PROFILE);
    } catch (err) {
      console.error("Error updating profile:", err);
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return {
    avatarInputRef,
    form,
    avatarPreview,
    error,
    saving,
    openAvatarPicker,
    handleFieldChange,
    handleAvatarFileChange,
    handleCancel,
    handleSave,
  };
}
