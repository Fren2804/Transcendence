import './Footer.css';
import { useTranslation } from "react-i18next";
import { ROUTES } from '@/config/routes';

export default function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="app-footer">
      <a href={ROUTES.PRIVACY} target="_blank" rel="noopener noreferrer">
        {t('privacy.policy.link')}
      </a>
      <span>© {new Date().getFullYear()} Astra</span>
    </footer>
  );
}
