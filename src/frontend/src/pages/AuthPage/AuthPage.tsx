import React, { useEffect, useState } from "react";
import { login as loginService, register } from "@/services/auth";
import { getMe } from "@/services/user";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/context/AuthContext";
import { MailIcon, LockIcon, ArrowRightIcon, UserIcon, School42Icon } from "@/assets/icons";
import { Box, Tabs, Tab, Stack, Typography } from "@mui/material";
import PerfilCard from "@/components/PerfilCard/PerfilCard";
import SubmitButton from "@/components/Profile/Button/Button";
import Particles from "@/components/Particles/Particles";
import { AuthTextField } from "@/components/MyTextFiled/MyTextFiled";
import "./AuthPage.css";
import { AUTH_API_URL } from '@/config/api';
import { ROUTES } from '@/config/routes';
import { validate } from "@/services/validate";


interface AuthProps {
  onLogin: () => void;
}

export default function Auth({ onLogin }: AuthProps) {
  const { t } = useTranslation();
  const [isLogin, setIsLogin] = useState(true);
  const [conecting, setConnecting] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [error, setError] = useState("");
  const { login } = useAuth();

  useEffect(() => {
    const hash = window.location.hash.startsWith('#')
      ? window.location.hash.slice(1)
      : window.location.hash;

    if (!hash) return;

    const params = new URLSearchParams(hash);
    const token = params.get('oauth_token');
    if (!token) return;

    const finalizeOAuthLogin = async () => {
      try {
        setConnecting(true);
        const me = await getMe(token);
        login(me, token);
        window.history.replaceState({}, document.title, window.location.pathname + window.location.search);
        onLogin();
      } catch (err: any) {
        const backendMessage =
          err?.response?.data?.message ||
          err?.data?.message ||
          err?.message;

        let messageToShow = "Une erreur est survenue.";
        if (Array.isArray(backendMessage)) {
          messageToShow = backendMessage[0];
        } else if (typeof backendMessage === "string") {
          messageToShow = backendMessage;
        }
        setError(messageToShow);
      } finally {
        setConnecting(false);
      }
    };

    void finalizeOAuthLogin();
  }, [login, onLogin]);

  const handle42Login = () => {
    setConnecting(true);
    window.location.assign(`${AUTH_API_URL}/42`);
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

      const usernameError = !isLogin
    ? validate(username, { required: true, minLength: 2, maxLength: 20 }, t)
    : "";

  const emailError = validate(email, { required: true, isEmail: true, maxLength: 40 }, t);

  const passwordError = validate(
    password,
    { required: true, minLength: 8, maxLength: 30 },
    t
  );

  const validationError = usernameError || emailError || passwordError;

  if (validationError) {
    setError(validationError);
    return;
  }

    try {
      setConnecting(true);
      let userData;

      if (isLogin) {
        userData = await loginService(email, password);
      } else {
        userData = await register(email, password, username);
      }
      //console.log(userData);
      if (userData.status)
      {
        throw userData;
      }

      const token = userData.access_token;
      const me = await getMe(token);
      login(me, token);
      onLogin();
    } catch (err: any) {
      const backendMessage =
        err?.response?.data?.message ||
        err?.data?.message ||
        err?.message;

      let messageToShow = "";
      if (Array.isArray(backendMessage)) {
        messageToShow = backendMessage[0];
      } else if (typeof backendMessage === "string") {
        messageToShow = backendMessage;
        if (err.code === "INVALID_EMAIL_OR_PASSWORD") {
          setError(t("error.invalid.credentials"));
        } else if (err.code === "USERNAME_ALREADY_IN_USE") {
          setError(t("error.username.in.use"));
        } else if (err.code === "EMAIL_ALREADY_IN_USE") {
          setError(t("error.email.in.use"));
        }
        else {
          setError(messageToShow);
        }
      }
    } finally {
      setConnecting(false);
    }
  }

  return (
    <div className="auth-layout">
      <div className="auth-particles" aria-hidden="true">
        <Particles
          particleColors={["#ffffff"]}
          particleCount={200}
          particleSpread={10}
          speed={0.1}
          particleBaseSize={100}
          moveParticlesOnHover
          alphaParticles={false}
          disableRotation={false}
          pixelRatio={1}
        />
      </div>

      <div className="auth-page">
        <Box>
          <Typography
            variant="h4"
            fontWeight={900}
            color="var(--text-primary)"
            textAlign="left"
            sx={{ mb: 4 }}
          >
            {isLogin ? t("logIn.title") : t("logIn.title.register")}
          </Typography>

          <PerfilCard className="edit-card">
            <Typography className="typography">
              {isLogin ? t("logIn.subtitle") : t("logIn.subtitle.register")}
            </Typography>

            <Tabs
              className="auth-tabs"
              value={isLogin ? 0 : 1}
              onChange={(_, v) => {
                setIsLogin(v === 0);
                setError("");
              }}
              centered
            >
              <Tab label={t("logIn.tabs.login")} />
              <Tab label={t("logIn.tabs.register")} />
            </Tabs>

            <Stack component="form" spacing={2} onSubmit={handleSubmit}>
              {!isLogin && (
                <AuthTextField
                  icon={<UserIcon width={18} height={18} color="var(--text-muted)" />}
                  placeholder={t("logIn.form.username.placeholder")}
                  type="text"
                  autoComplete="username"
                  passwordToggle={false}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  rules={{ required: true, minLength: 2, maxLength: 20 }}
                />
              )}

              <AuthTextField
                icon={<MailIcon width={18} height={18} color="var(--text-muted)" />}
                placeholder={t("logIn.form.email.placeholder")}
                type="email"
                autoComplete="email"
                passwordToggle={false}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                rules={{ required: true, isEmail: true, maxLength: 40 }}
              />

              <AuthTextField
                icon={<LockIcon width={18} height={18} color="var(--text-muted)" />}
                placeholder={t("logIn.form.password.placeholder")}
                type="password"
                autoComplete="current-password"
                passwordToggle
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                rules={{ required: true, minLength: 8, maxLength: 30 }}
              />

              {error && (
                <Typography className="added-error">
                  {error}
                </Typography>
              )}

              <SubmitButton
                icon={<ArrowRightIcon width={18} height={18} />}
                type="submit"
                disabled={conecting}
                isUpper={true}
              >
                {isLogin ? t("logIn.form.submit.login") : t("logIn.form.submit.register")}
              </SubmitButton>
            </Stack>

            {/* Divider with text */}
            <div className="divider-section">
              <div className="divider-wrapper">
                <div className="divider-line-container">
                  <div className="divider-line"></div>
                </div>
                <div className="divider-text-container">
                  <span className="divider-text">{t("logIn.form.separator")}</span>
                </div>
              </div>
            </div>

            {/* Social buttons */}
            <div className="social-buttons-grid">
              <SubmitButton
                icon={<School42Icon width={18} height={18} />}
                type="button"
                disabled={conecting}
                onClick={handle42Login}
                isUpper={false}
              >
                {t("logIn.form.button.connect42")}
              </SubmitButton>
            </div>
          </PerfilCard>

          <p className="auth-privacy-link">
            <a href={ROUTES.PRIVACY} target="_blank" rel="noopener noreferrer">
              {t('privacy.policy.link')}
            </a>
          </p>
        </Box>
      </div>
    </div>
  );
}
