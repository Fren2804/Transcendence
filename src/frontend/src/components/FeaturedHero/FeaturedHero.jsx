import '@/components/FeaturedHero/FeaturedHero.css';
import { useTranslation } from 'react-i18next';
import { PlayIcon, StarIcon} from "@/assets/icons";
import { ImageWithFallback } from "../ImageWithFallback/ImageWithFallback";
import SubmitButton from "@/components/Profile/Button/Button";
import { useMusic } from '@/context/MusicContext';
import { getSongById } from '@/services/song';
import { MODE_GLOBAL } from '@/context/music.constants';

export const FeaturedHero = () => {
  const { t } = useTranslation();
  const { handlePlay } = useMusic();

  async function handlePlayButtonClick() {
    try {
      const song = await getSongById(1);
      handlePlay(song, { mode: MODE_GLOBAL });
    } catch (error) {
      console.error('Error fetching song:', error);
    }
  }

  return (
    <section
      // IMAGE BACKGROUND
      className="featured-hero"
      aria-hidden="false">
      <ImageWithFallback
        className="featured-hero__bg"
        src="https://images.unsplash.com/photo-1693834069271-e5013fb8ede2?auto=format&fit=crop&q=80&w=1200"
        alt="Space hero background"
      />
      <div className="featured-hero__overlay overlay--left" />
      <div className="featured-hero__overlay overlay--top" />

      {/* CONTENT */}
      <div className="featured-hero__content">

      {/* titles */}
        <h2 className="featured-hero__subtitle">
          <StarIcon style={{ fill:"#facc15", width: 17, height: 17 }} />
          {t('home.featuredHero.subtitle')}
        </h2>
        <h1 className="featured-hero__title">
          {t('home.featuredHero.title_1')}
        </h1>
        <h1 className="featured-hero__title2">
            {t('home.featuredHero.title_2')}
        </h1>
        <p className="featured-hero__description">
          {t('home.featuredHero.description')}
        </p>

      {/* Buttones */}
      <div className="featured-hero__actions">
        <SubmitButton
          icon={<PlayIcon size={18} />}
          type="submit"
          isUpper={false}
          onClick={handlePlayButtonClick}
        >
          {t('home.featuredHero.button_1.label')}
        </SubmitButton>
      </div>
    </div>
  </section>)
}
