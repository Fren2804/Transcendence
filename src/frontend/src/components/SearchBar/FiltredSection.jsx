import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Box } from "@mui/material";
import PerfilCard from "@/components/PerfilCard/PerfilCard";
import SubmitButton from "@/components/Profile/Button/Button";
import { getAllGenre } from "@/services/MusicGenres";
import { AuthTextField } from "@/components/MyTextFiled/MyTextFiled";
import "./FiltredSection.css";

export default function FiltredSection({ onChangeFilters }) {
  const { t } = useTranslation();

  const [filters, setFilters] = useState({
    sortBy: "title",
    order: "asc",
    genreId: null,
    minDuration: null,
    maxDuration: null,
  });

  const [genres, setGenres] = useState([]);

  const updateFilters = (newValues) => {
    const updated = { ...filters, ...newValues };

    // 1. No allow negatives numbers for durations
    if (updated.minDuration != null && updated.minDuration < 0) {
      updated.minDuration = 0;
    }
    if (updated.maxDuration != null && updated.maxDuration < 0) {
      updated.maxDuration = 0;
    }

    // 2. maxDuration can't be less than minDuration
    if (
      updated.minDuration != null &&
      updated.maxDuration != null &&
      updated.maxDuration < updated.minDuration
    ) {
      updated.maxDuration = updated.minDuration;
    }

    setFilters(updated);
    onChangeFilters(updated);
  };

  useEffect(() => {
    async function loadGenres() {
      try {
        const data = await getAllGenre();
        setGenres(data);
      } catch (err) {
        console.error("Erreur chargement genres :", err);
      }
    }
    loadGenres();
  }, []);

  return (
    <Box>
      <PerfilCard className="edit-card">

        <span>{t("filtredSection.sortBy.title")}</span>
        <div className="buttons-container">

          <SubmitButton
            type={filters.sortBy === "title" && filters.order === "asc" ? "submit" : "button"}
            onClick={() => updateFilters({ sortBy: "title", order: "asc" })}
          >
            {t("filtredSection.sortBy.label.title.ascending")}
          </SubmitButton>

          <SubmitButton
            type={filters.sortBy === "title" && filters.order === "desc" ? "submit" : "button"}
            onClick={() => updateFilters({ sortBy: "title", order: "desc" })}
          >
            {t("filtredSection.sortBy.label.title.descending")}
          </SubmitButton>

          <SubmitButton
            type={filters.sortBy === "artist" && filters.order === "asc" ? "submit" : "button"}
            onClick={() => updateFilters({ sortBy: "artist", order: "asc" })}
          >
            {t("filtredSection.sortBy.label.artist.ascending")}
          </SubmitButton>

          <SubmitButton
            type={filters.sortBy === "artist" && filters.order === "desc" ? "submit" : "button"}
            onClick={() => updateFilters({ sortBy: "artist", order: "desc" })}
          >
            {t("filtredSection.sortBy.label.artist.descending")}
          </SubmitButton>

        </div>

        {/* GENRES */}
        {genres.length > 0 && (
          <div >
            <span>{t("filtredSection.genres.title")}</span>

            <div className="buttons-container">
              {genres.map((genre) => {
                const isSelected = filters.genreId === genre.id;

                return (
                  <SubmitButton
                    key={genre.id}
                    type={isSelected ? "submit" : "button"}
                    onClick={() => updateFilters({ genreId: isSelected ? null : genre.id })}
                  >
                    {genre.name}
                  </SubmitButton>
                );
              })}
            </div>
          </div>
        )}

        {/* DURATION */}
        <div>
          <span>{t("filtredSection.duration.title")}</span>
          <div className="duration-inputs">
          <AuthTextField
            label={t("filtredSection.duration.min.placeholder")}
            type="number"
            passwordToggle={false}
            value={filters.minDuration ? filters.minDuration / 60 : ""}
            onChange={(e) => updateFilters({ minDuration: e.target.value ? parseInt(e.target.value, 10) * 60 : null })}
            inputProps={{ min: 0 }}
            onKeyDown={(e) => ["e", "E", "+", "-", "."].includes(e.key) && e.preventDefault()}
          />
          <AuthTextField
            label={t("filtredSection.duration.max.placeholder")}
            type="number"
            value={filters.maxDuration ? filters.maxDuration / 60 : ""}
            onChange={(e) => updateFilters({ maxDuration: e.target.value ? parseInt(e.target.value, 10) * 60 : null })}
            inputProps={{ min: 0 }}
            onKeyDown={(e) => ["e", "E", "+", "-", "."].includes(e.key) && e.preventDefault()}
          />
          </div>
        </div>
      </PerfilCard>
    </Box>
  );
}
