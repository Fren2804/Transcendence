import React, { useContext } from "react";
import { Slider } from "@mui/material";
import { Volume2Icon, Volume1Icon, Volume0Icon, VolumeOffIcon } from "@/assets/icons";
import { MusicContext } from "@/context/MusicContext";
import "./VolumeSlider.css";

export const VolumeSlider = () => {
  const { volume, setVolume, volumeMax, muteVolume } = useContext(MusicContext);
  let iconVolume;

  if (volume === 0) {
    iconVolume = <VolumeOffIcon />;
  } else if (volume < volumeMax * 0.33) {
    iconVolume = <Volume0Icon />;
  } else if (volume < volumeMax * 0.66) {
    iconVolume = <Volume1Icon />;
  } else {
    iconVolume = <Volume2Icon />;
  }

  return (
    <div className="volume group">
      <button
        className="volume-icon"
        onClick={() => muteVolume()}>
        {iconVolume}
      </button>
      <Slider
        className="volume-slider"
        value={volume}
        onChange={(e, newValue) => setVolume(newValue)}
        min={0}
        max={volumeMax}
        sx={{
          width: 100,
          height: 4,
          padding: 0,
          '& .MuiSlider-track': {
            backgroundColor: '#6366f1',
            border: 'none',
            height: 4,
          },
          '& .MuiSlider-rail': {
            backgroundColor: '#1e293b',
            height: 4,
          },
          '& .MuiSlider-thumb': {
            display: 'true',
            backgroundColor: '#6366f1',
            height: 8,
            width: 8,
          },
          '& .MuiSlider-thumb:hover': {
            boxShadow: 'none',
          },
        }}
      />
    </div>
  );
};
