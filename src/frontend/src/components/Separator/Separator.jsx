import '@/components/Separator/Separator.css';
import { useTranslation } from 'react-i18next';
// import { Link } from 'react-router-dom';

export const Separator = ({
    title,
    // linkText,
    // linkHref
  }) => {
  const { t } = useTranslation();

  return (
    <div className="separator">
      <h2 className="separator__title">{title}</h2>
        {/* <Link to={linkHref} className="separator__link"> */}
        {/* {linkText} */}
      {/* </Link> */}
    </div>
  );
}
