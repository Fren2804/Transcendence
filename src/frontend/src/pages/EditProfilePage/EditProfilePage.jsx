// ✅ Ajoute l'import
import { useState, useEffect } from 'react';
import { useAuth } from "@/context/AuthContext";
import { useTranslation } from "react-i18next";
import { motion } from "motion/react";
import { useNavigate } from "react-router-dom";
import { useEditProfileForm } from "../../hooks/useEditProfileForm";

// Components
import { Box, Stack, Typography } from "@mui/material";
import PerfilCard from "@/components/PerfilCard/PerfilCard";
import Avatar from "@/components/Profile/Avatar/Avatar";
import PerfileButton from "@/components/Profile/Button/Button";
import { AuthTextField } from "@/components/MyTextFiled/MyTextFiled";
import { CheckIcon, XIcon } from "@/assets/icons";
import "./EditProfilePage.css";

export default function EditProfilePage() {
  const { user, login } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();


  const {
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
  } = useEditProfileForm({ user, login, navigate });

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
      <Box className="edit-wrapper">
        <Typography
          variant="h4"
          fontWeight={900}
          color="var(--text-primary)"
          textAlign="left"
          sx={{ mb: 4 }}
        >
          {t("profile.edit.title")}
        </Typography>
        <PerfilCard className="edit-card">
          {/* Avatar */}
          <div className="avatar-section">
            <Avatar
              src={
                avatarPreview ||
                user?.avatarUrl ||
                user?.avatarKey
              }
              editable
              onClick={openAvatarPicker}
            />

            <input
              ref={avatarInputRef}
              type="file"
              accept="image/png,image/jpeg,image/gif"
              onChange={handleAvatarFileChange}
              style={{ display: "none" }}
            />

            <button className="avatar-change-btn"
              type="button"
              onClick={openAvatarPicker}>
              {t("profile.edit.changeAvatar")}
            </button>
          </div>

          {/* Form */}
          <Stack spacing={3}>
            <div className="two-columns">

              {/* First Name */}
              <div className="field-block">
                <label className="field-label">
                  {t("profile.edit.form.firstName.label")}
                </label>
                <AuthTextField
                  placeholder={t("profile.edit.form.firstName.placeholder")}
                  type="text"
                  value={form.firstName}
                  onChange={handleFieldChange("firstName")}
                />
              </div>

              {/* Last Name */}
              <div className="field-block">
                <label className="field-label">
                  {t("profile.edit.form.lastName.label")}
                </label>
                <AuthTextField
                  placeholder={t("profile.edit.form.lastName.placeholder")}
                  type="text"
                  value={form.lastName}
                  onChange={handleFieldChange("lastName")}
                />
              </div>
            </div>

            {/* Username */}
              <div className="field-block">
                <label className="field-label">
                  {t("profile.edit.form.username.label")}
                </label>
                <AuthTextField
                  placeholder={t("profile.edit.form.username.placeholder")}
                  type="text"
                  value={form.username}
                  onChange={handleFieldChange("username")}
                />
              </div>

            {/* Bio */}
            <div className="field-block">
              <label className="field-label">
                {t("profile.edit.form.biography.label")}
              </label>
              <AuthTextField
                placeholder={t("profile.edit.form.biography.placeholder")}
                type="text"
                value={form.bio}
                onChange={handleFieldChange("bio")}
              />
            </div>

            {/* Birthdate */}
            <div className="field-block">
              <label className="field-label">
                {t("profile.edit.form.birthDate.label")}
              </label>
              <AuthTextField
                placeholder={t("profile.edit.form.birthDate.placeholder")}
                type="date"
                value={form.birthDate}
                onChange={handleFieldChange("birthDate")}
              />
            </div>

            {error && (
              <Typography className="added-error">
                {error}
              </Typography>
            )}

            {/* Button Cancel or Save */}
            <div className="accept-buttons-grid">
              <PerfileButton
                icon={<XIcon width={18} height={18} />}
                type="button"
                onClick={handleCancel}
                disabled={saving}
              >
                {t("profile.edit.form.cancel")}
              </PerfileButton>

              <PerfileButton
                icon={<CheckIcon width={18} height={18} />}
                type="button"
                onClick={handleSave}
                disabled={saving}  // ✅
              >
                {saving ? t("profile.edit.form.saving") : t("profile.edit.form.submit")}
              </PerfileButton>
            </div>
          </Stack>
        </PerfilCard>
      </Box>
    </motion.div>
  );
}
