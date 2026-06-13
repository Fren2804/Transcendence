import "./PlaylistHeader.css";
import { MusicIcon } from "@/assets/icons";
import { useTranslation } from 'react-i18next';
import { ImageWithFallback } from "../ImageWithFallback/ImageWithFallback";

export default function PlaylistHeader({
    songsCount = null,
    playlistImg,
    title,
    subtitle,
    action = null,
}) {

    const { t } = useTranslation();

    return (
        <div className="playlistHeader">
            {/*compound and single are just made-up tags so that the start animations trigger every time you switch from single to compound*/}
            {/* Track title and image */}
            <div className="logo-container">
                <ImageWithFallback
                    src={playlistImg}
                    alt="Playlist logo"
                    className="playlistLogo"
                />
                {action && <div className="playlistHeader-action">{action}</div>}
            </div>

            <div className="playlistText">
                <p>{subtitle}</p>
                <h1>{title}</h1>
                {songsCount !== null && (
                    <p className="tracks-count">
                        <MusicIcon size={20} className="icon" />
                        {t("playlist.detailPage.tracks", { count: songsCount })}
                    </p>
                )}
            </div>
        </div>
    );
}
