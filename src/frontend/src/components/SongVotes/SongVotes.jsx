import React, { useState, useEffect } from 'react';
import './SongVotes.css';
import confetti from "../../assets/gifs/confetti.gif";
import { useTranslation } from "react-i18next";
import { ImageWithFallback } from "@/components/ImageWithFallback/ImageWithFallback";
import { CheckIcon, ThumbsIcon, HourglassIcon } from "@/assets/icons";

export default function SongVotes ({ songs, onVote, votingOpen, timeLeft })
{
    const { t } = useTranslation();
    const [showConfetti, setShowConfetti] = useState(false);

    //show confetti when votation ends
    useEffect(() => {
        if (!votingOpen) {
            setShowConfetti(true);
            const timeout = setTimeout(() => setShowConfetti(false), 3000) //makes the gif disappear after 3 secs
            return () => clearTimeout(timeout);
        }
        else {
            setShowConfetti(false); // fixes bug when u click next round too soon and confetti still is being showed
        }
    }, [votingOpen]); //useEffect is triggered when votationOpen changes

    return (
        <section className="song-votes-container">
            {showConfetti && (
                <img src={confetti} alt="confetti" className="confetti-gif" />
            )}
            <div className="vote-header">
                <span className="vote-subtitle">{t('songVotes.voteSubtitle')}</span>
                <span className="vote-timer">{votingOpen && (timeLeft <= 10 && timeLeft >= 0) ? `${timeLeft}s` : ""}</span>
            </div>

        {!votingOpen && (
            <span className="voting-closed-msg">
                <HourglassIcon size={20} />
                {t('songVotes.votingClosed')}
            </span>
        )}

          <ul className="song-list">
            {songs
                .map((song) => {
                return (
                <li key={song.id} className={`song-item ${votingOpen ? '' : 'voting-disabled'}`}>
                    <div>
                        <span className="song-title">{song.title}</span>
                        <span className="song-artist">{song.artist}</span>
                    </div>
                    <div className="vote-section">
                        <span>{song.votes}</span>
                        <button
                            className="vote-btn"
                            onClick={() => votingOpen && onVote(song.id)}> {/*can only vote if its open*/}
                            {song.userVoted ? <CheckIcon size={15} /> : <ThumbsIcon size={15} />}
                        </button>
                    </div>
                </li>
                );
                })}
          </ul>
        </section>
    )
}
