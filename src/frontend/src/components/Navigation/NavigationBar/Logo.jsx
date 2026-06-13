import { StarIcon } from "@/assets/icons";
import "@/components/Navigation/NavigationBar/Logo.css";

export default function Logo() {
  return (
        <div className="logo">
            <div className="logo__circle">
                <StarIcon className="logo__icon" />
            </div>
            <span className="logo__text">ASTRA</span>
        </div>
  );
}
