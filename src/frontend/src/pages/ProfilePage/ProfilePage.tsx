import { useState, useEffect } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import { ROUTES } from '@/config/routes';
import { useAuth } from "@/context/AuthContext";
import { useTranslation } from "react-i18next";
import { getUsersId } from "@/services/user";
import { UserIcon, CalendarIcon } from "@/assets/icons";
import "@/pages/ProfilePage/ProfilePage.css";
import Avatar from "@/components/Profile/Avatar/Avatar";
import SubmitButton from "@/components/Profile/Button/Button";
import { useLocation } from "react-router-dom";
import ProfilePageSettings from "@/pages/ProfilePage/ProfilePageSettings";
import Footer from "@/components/Footer/Footer";

export const Profile = () => {
    const location = useLocation();
    const status = location.state?.status;
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { id } = useParams<{ id?: string }>();
    const { user, loading: authLoading, logout } = useAuth();

    const [userDisplay, setUserDisplay] = useState<any>(null);
    const [fetchLoading, setFetchLoading] = useState(true);

    const isOwnProfile = !id || id === user?.id;

    useEffect(() => {
        if (!user)
            return;
        setFetchLoading(true);

        if (isOwnProfile) {
            setUserDisplay(user);
            setFetchLoading(false);
        } else {
            getUsersId(id)
                .then(data => setUserDisplay(data))
                .catch(err => console.error("Erreur fetch profil:", err))
                .finally(() => setFetchLoading(false));
        }
    }, [id, user]);

    const formatDate = (dateString: string) => {
        if (!dateString) return t("profile.birthDate");
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return t("profile.birthDate");
        return date.toLocaleDateString("en-US", {
            month: "long", day: "numeric", year: "numeric"
        });
    };

    if (authLoading || fetchLoading)
        return <div>{t("loading.message")}</div>;
    if (!user)
        return <Navigate to={ROUTES.AUTH} replace />;

    const avatarImage = userDisplay?.avatarUrl;
    const username = userDisplay?.username || t("home.topBar.guest");
    const bio = userDisplay?.bio || t("profile.biography");
    const firstName = userDisplay?.firstName || t("profile.firstName");
    const birthDate = userDisplay?.birthDate || t("profile.birthDate");

    return (
        <div className="profile-wrapper">
            <div className="content">

                {/* Header */}
                <div className="header">
                    <Avatar
                        src={avatarImage}
                        status={status}
                    />
                    <div className="header-info">
                        <h1>{username}</h1>
                        <p className="bio">{bio}</p>
                        <div className="meta">
                            <div>
                                <UserIcon fontSize="small" />
                                <span>{firstName}</span>
                            </div>
                            <div>
                                <CalendarIcon fontSize="small" />
                                <span>{formatDate(birthDate)}</span>
                            </div>
                        </div>
                    </div>

                    {/* Bouton Edit (when in my own profile) */}
                    {isOwnProfile && (
                        <div className="profile-edit-btn-container">
                            <SubmitButton onClick={() => navigate(ROUTES.EDIT_PROFILE)}>
                                {t("profile.button.edit")}
                            </SubmitButton>
                        </div>
                    )}
                </div>

                {/* Settings (when in my own profile) */}
                {isOwnProfile && (
                    <ProfilePageSettings userId={String(user?.id)} onLogout={logout} />
                )}
            </div>
            <Footer />
        </div>
    );
};

export default Profile;

