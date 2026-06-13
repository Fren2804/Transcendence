import React from "react";
import { Slider } from "@mui/material";
import "./ProgressBar.css";
import { MODE_ROOM, MODE_GLOBAL } from "@/context/music.constants";

const formatDuration = (sec) => {
  if (typeof sec !== "number" || isNaN(sec)) return "0:00";

  const total = Math.floor(sec);
  const min = Math.floor(total / 60);
  const s = total % 60;

  return `${min}:${s.toString().padStart(2, "0")}`;
};

export const ProgressBar = ({ currentTime, duration, onChange, mode = MODE_GLOBAL }) => {
  const isRoom = mode === MODE_ROOM;

  return (
    <div className="progress-container">
      <span className="time">{formatDuration(currentTime)}</span>

      <Slider
        className="progress-slider"
        value={currentTime}
        onChange={isRoom ? undefined : (e, newValue) => onChange(newValue)}
        min={0}
        max={duration || 100}
        // disabled={isRoom}
        sx={{
          width: '100%',
          height: 4,
          padding: 0,
          '& .MuiSlider-track': {
            backgroundColor: '#6366f1',
            backgroundImage: 'linear-gradient(to right, #6366f1, #a855f7)',
            border: 'none',
            height: 4,
            boxShadow: '0 0 10px rgba(99, 102, 241, 0.5)',
          },
          '& .MuiSlider-rail': {
            backgroundColor: '#1e293b',
            height: 4,
          },
          '& .MuiSlider-thumb': {
            backgroundColor: 'white',
            width: 10,
            height: 10,
            opacity: isRoom ? 0 : 0, // thumb invisible dans les deux cas
            transition: 'opacity 0.2s',
          },
          '&:hover .MuiSlider-thumb': {
            opacity: isRoom ? 0 : 1, // en room: même au hover, thumb invisible
          },
          '&.Mui-disabled': {
            opacity: 1, // garde le même style même en disabled
            pointerEvents: isRoom ? 'none' : 'auto', // désactive les interactions en mode room
          },
        }}
      />

      <span className="time">{formatDuration(duration || 0)}</span>
    </div>
  );
};
