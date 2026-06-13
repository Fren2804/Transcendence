import React from "react";
import { SearchIcon} from "@/assets/icons";
import "@/components/SearchBar/SearchBar.css";
import { useTranslation } from 'react-i18next';

export default function SearchBar({ value, onChange, onFocus, onKeyDown, placeholder }) {
  const { t } = useTranslation();
  return (
    <div className="searchbar">
      <SearchIcon className="searchbar__icon" />
      <input
        type="text"
        className="searchbar__input"
        placeholder={placeholder ?? t('home.searchBar.placeholder')}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={onFocus}
        onKeyDown={onKeyDown}
      />
    </div>
  );
}
