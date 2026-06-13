import { NavLink, useLocation } from 'react-router-dom';
import '@/components/Navigation/NavButton/NavButton.css';

export default function NavButton({ icon: Icon, label, path, id, showDot }) {
  const location = useLocation();
  const isActive = location.pathname === path;

  return (
    <NavLink
      to={path}
      id={id}
      className={`nav-button ${isActive ? 'nav-button--active' : 'nav-button--default'}`}
      title={label}
    >
      <div className="nav-button__icon-wrapper">
        {Icon && <Icon className="nav-button__icon" />}
        {showDot && <span className="nav-button__dot" />}
      </div>
      <span className="nav-button__label">{label}</span>
    </NavLink>
  );
}
