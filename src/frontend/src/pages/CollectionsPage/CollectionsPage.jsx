import { useEffect, useState } from 'react';
import "./CollectionsPage.css"
import { getPlaylistsByUser, createPlaylist, deletePlaylistID } from '@/services/playlists';
import { Box } from '@mui/material';
import { useTranslation } from 'react-i18next';
import PaginationControl from "@/components/Pagination/PaginationControl";
import SubmitButton from "@/components/Profile/Button/Button";
import { MinusIcon, PlusIcon } from "@/assets/icons";
import PerfilCard from "@/components/PerfilCard/PerfilCard";
import { AuthTextField } from "@/components/MyTextFiled/MyTextFiled";
import { useAuth } from '@/context/AuthContext';
import { useNavigate, generatePath } from 'react-router-dom';
import { ROUTES } from '@/config/routes';
import MediaCard from '@/components/MediaCard/MediaCard';

export default function Collection({ searchQuery = '' }) {
  const { t } = useTranslation();
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [playlists, setPlaylists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const [isCreatingPlaylist, setIsCreatingPlaylist] = useState(false);
  const [titlePlaylist, setTitlePlaylist] = useState("");
  const [isValidTextField, setIsValidTextField] = useState(false);

  const toggleCreatingPlaylist = () => {
    setTitlePlaylist("");
    setIsCreatingPlaylist(prev => !prev);
  };

const toggleSaveCreatingPlaylist = async () => {
  if (!titlePlaylist.trim()) {
    return;
  }

  if (!user?.id) {
    setError(t('user.error.fetch.message'));
    return;
  }

  try {
    await createPlaylist({
      title: titlePlaylist,
      bio: "",
      coverKey: "",
      fav: false,
    });

    await fetchPlaylists();
    setIsCreatingPlaylist(false);
  } catch (err) {
    console.error("Erreur création playlist :", err);
  }
};

  const fetchPlaylists = async () => {
  if (!user?.id) {
    setLoading(false);
    setPlaylists([]);
    return;
  }

  try {
    setLoading(true);
    const data = await getPlaylistsByUser(page, 20);
    //console.log('Playlists fetched:', data.data);
    setPlaylists(data.data || []);
    setTotalPages(data.meta?.totalPages || 1);
    setError(null);
  } catch (err) {
    console.error('Error fetching playlists:', err);
    setError(t('user.error.fetch.message'));
    setTotalPages(1);
    setPlaylists([]);
  } finally {
    setLoading(false);
  }
};

useEffect(() => {
  fetchPlaylists();
}, [user?.id, page]);


  const filteredPlaylists = playlists.filter(playlist => {
    if (!searchQuery)
      return true;
    const q = searchQuery.toLowerCase();
    return (
      playlist.title.toLowerCase().includes(q) ||
      (playlist.bio ?? '').toLowerCase().includes(q)
    );
  });

  return (
    <div>
      <div className="header">
        <div className="header-label">
          <h2>{t('playlist.collectionPage.title')}</h2>
          <p>{t('playlist.collectionPage.subtitle')}</p>
        </div>
        <SubmitButton
          icon={<PlusIcon width={18} height={18} />}
          type="button"
          onClick={toggleCreatingPlaylist}
        >
          { isCreatingPlaylist ?
            t('playlist.collectionPage.cancel.creatPlaylist.button.label') :
            t('playlist.collectionPage.creatPlaylist.button.label')
          }
        </SubmitButton>
      </div>
      {isCreatingPlaylist && (
          <Box className="creat-wrapper">
            <PerfilCard className="creat-card">
                <div className="field-block field-grow">
                    <label className="field-label">
                        {t('playlist.collectionPage.playlistName.label')}
                    </label>
                    <AuthTextField
                        placeholder={t('playlist.collectionPage.playlistName.placeholder')}
                        type="text"
                        value={titlePlaylist}
                        onChange={(e) => setTitlePlaylist(e.target.value)}
                        rules={{ required: true, minLength: 2, maxLength: 20 }}
                        onValidChange={setIsValidTextField}
                    />
                </div>
                <div className="buttons-right">
                    <SubmitButton
                      type="button"
                      onClick={toggleSaveCreatingPlaylist}
                      disabled={!isValidTextField}
                      >
                        {t('playlist.collectionPage.creat.button.label')}
                    </SubmitButton>
                </div>
            </PerfilCard>
          </Box>
      )}
      {error && <p style={{ textAlign: 'center', padding: '2rem', color: 'red' }}>{error}</p>}
      {!loading && !error && filteredPlaylists.length === 0 && (
        <p style={{ textAlign: 'center', padding: '2rem' }}>{t('playlist.collectionPage.empty')}</p>
      )}
      {!authLoading && !user?.id && (
        <p style={{ textAlign: 'center', padding: '2rem', color: 'red' }}>
          {t('user.error.fetch.message')}
        </p>
      )}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
          gap: 2,
          mt: 3,
        }}
      >
      {filteredPlaylists.map(playlist => (
        <MediaCard
          key={playlist.id}
          image={playlist.coverKey}
          title={playlist.title}
          author={t('playlist.detailPage.tracks', { count: playlist.songsCount ?? 0 })}
          actionIcon={<MinusIcon size={16} />}
          onAction={async () => {
            await deletePlaylistID(playlist.id);
            await fetchPlaylists();
          }}
          onClick={() =>
            navigate(generatePath(ROUTES.DETAIL_PLAYLIST_ID, { playlistId: playlist.id }), {
              state: { playlist },
            })
          }
        />
      ))}

      </Box>
      {totalPages > 1 && (
        <PaginationControl
          page={page}
          totalPages={totalPages}
          onChange={(e, value) => setPage(value)}
        />
      )}
    </div>
  );
}
