import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { GlobeIcon, LogOutIcon, APIIcon, TrashIcon, AnalyzeIcon } from "@/assets/icons";
import SettingsBlock from "@/components/Profile/SettingsBlock/SettingsBlock";
import SubmitButton from "@/components/Profile/Button/Button";
import type { ApiKey } from "@/services/api-keys";
import { getApiKeys, createApiKey as createApiKeyService, revokeApiKey as revokeApiKeyService } from "@/services/api-keys";
import ApiModal from "@/pages/ProfilePage/modaleApi";
import { postRequestEmailAnalytics, requestDeleteHistorial, confirmDeleteHistorial } from "@/services/analytics"
import { AuthTextField } from "@/components/MyTextFiled/MyTextFiled";
import { useMusic } from "@/context/MusicContext";
import { API_BASE_URL } from "@/config/api";
import "@/pages/ProfilePage/ProfilePage.css";

interface ProfilePageSettingsProps {
    userId?: string;
    onLogout: () => void;
}

export const ProfilePageSettings = ({ userId, onLogout }: ProfilePageSettingsProps) => {
    const { t, i18n } = useTranslation();

    // Settings state
    const normalizeLang = (lang: string) => lang.split("-")[0];
    const [currentLanguage, setLanguage] = useState(normalizeLang(i18n.language || "en"));
    const [apiKeys, setApiKeys] = useState<ApiKey[]>([]);
    const [loadingKeys, setLoadingKeys] = useState(false);
    const [showNewKeyModal, setShowNewKeyModal] = useState(false);
    const [newKeyValue, setNewKeyValue] = useState<string | null>(null);
    const [confirmDelete, setConfirmDelete] = useState<ApiKey | null>(null);
    const [isValidTextField, setIsValidTextField] = useState(false);

    const { setHistoryRefreshToken } = useMusic();

    const handleLanguageChange = (lang: string) => {
        i18n.changeLanguage(lang);
        setLanguage(lang);
    };

    const fetchKeys = async () => {
        setLoadingKeys(true);
        try {
            const data = await getApiKeys();
            setApiKeys(data || []);
        } catch (err) {
            console.error("fetchKeys:", err);
            setApiKeys([]);
        } finally {
            setLoadingKeys(false);
        }
    };

    useEffect(() => {
        fetchKeys();
    }, []);

    const [isSendedEmailAnalitics, setIsSendedEmailAnalitics] = useState(false);
    const [loadingSendEmailAnalitics, setLoadingSendEmailAnalitics] = useState(false);

    // yes i know, we dont use this getter but is more clean for me sorry
    const [isSendedTokenDelete, setIsSendedTokenDelete] = useState(false);
    const [loadingSendTokenDelete, setLoadingSendTokenDelete] = useState(false);

    const [isValidToken, setIsValidToken] = useState(false);
    const [loadingIsVerifToken, setLoadingIsVerifToken] = useState(false);
    const [myToken, setMyToken] = useState("");

    const [step, setStep] = useState<"idle" | "sending" | "waitingToken" | "verifying" | "done">("idle");

    async function apiCall<T>(
        requestFn: () => Promise<T>,
        setLoading: (v: boolean) => void,
        setSuccess?: (v: boolean) => void
    ): Promise<T | null> {
        setLoading(true);
        setSuccess?.(false);

        try {
            const data = await requestFn();
            setSuccess?.(true);
            return data;
        } catch (err) {
            setSuccess?.(false);
            return null;
        } finally {
            setLoading(false);
        }
    }

    const fetchMailAnalitics = () =>
        apiCall(
            () => postRequestEmailAnalytics(String(userId)),
            setLoadingSendEmailAnalitics,
            setIsSendedEmailAnalitics
        );
    const fetchRequestTokenDelete = () =>
        apiCall(
            () => requestDeleteHistorial(String(userId)),
            setLoadingSendTokenDelete,
            setIsSendedTokenDelete
        );

    const fetchVerifMyTokenDelete = async (token: string) => {
        const data = await apiCall(
            () => confirmDeleteHistorial(token),
            setLoadingIsVerifToken,
            setIsValidToken
        );

        //console.log("Token verification response:", data);

        if (data.message == "Invalid or expired token")
        {
            return false;
        }
        
        const ok = data && !data.error;
        if (ok) setHistoryRefreshToken((t: number) => t + 1);
        return ok;
    };

    const createKey = async (name?: string) => {
        try {
            const created = await createApiKeyService(name);
            setNewKeyValue(created.key || null);
            setShowNewKeyModal(true);
            await fetchKeys();
        } catch (err) {
            console.error("createKey:", err);
        }
    };

    const revokeKey = async (keyId: string) => {
        try {
            await revokeApiKeyService(keyId);
            setConfirmDelete(null);
            await fetchKeys();
        } catch (err) {
            console.error("revokeKey:", err);
        }
    };

    const copyKeyToClipboard = async (value: string | null) => {
        if (!value) return;
        try {
            await navigator.clipboard.writeText(value);
        } catch {
        }
    };

    return (
        <div className="settings">
            <h3>{t("profile.settings.title")}</h3>

            {/* Language */}
            <SettingsBlock
                icon={<GlobeIcon fontSize="small" style={{ color: "#619FF8" }} />}
                title={t("profile.settings.language.title")}
                sections={[
                    {
                        type: "custom",
                        label: t("profile.settings.language.label"),
                        render: () => (
                            <select
                                value={currentLanguage}
                                onChange={(e) => handleLanguageChange(e.target.value)}
                            >
                                <option value="en">{t("profile.settings.language.english.label")}</option>
                                <option value="fr">{t("profile.settings.language.french.label")}</option>
                                <option value="es">{t("profile.settings.language.spanish.label")}</option>
                            </select>
                        ),
                    },
                ]}
            />

            {/* Send Analytics */}
            <SettingsBlock
                icon={<AnalyzeIcon fontSize="small" style={{ color: "#6F7BE1" }} />}
                title={t("profile.settings.sendAnalitics.title")}
                sections={[
                    {
                        type: "custom",
                        label: (
                            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                                <span>{t("profile.settings.sendAnalitics.label_1")}</span>
                                {loadingSendEmailAnalitics && (
                                    <span>{t("loading.message")}</span>
                                )}
                                {isSendedEmailAnalitics && (
                                    <span>{t("profile.settings.sendAnalitics.label_2")}</span>
                                )}
                            </div>
                        ),

                        render: () => (
                            <div className="api-actions">
                                <SubmitButton onClick={() => fetchMailAnalitics()} disabled={(loadingSendEmailAnalitics)} type="submit">
                                    {t("profile.settings.sendAnalitics.button.label")}
                                </SubmitButton>
                            </div>
                        )
                    }
                ]}
            />

            {/* Request Delete Historial */}
            <SettingsBlock
                icon={<TrashIcon fontSize="small" style={{ color: "#B781EA" }} />}
                title={t("profile.settings.deleteHistory.title")}
                sections={[
                    {
                        type: "custom",
                        label: (
                            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                                <span>{t("profile.settings.deleteHistory.label")}</span>

                                {step === "sending" && <span>{t("loading.message")}</span>}
                                {step === "verifying" && <span>{t("loading.message")}</span>}
                                {step === "waitingToken" && (
                                    <span>{t("profile.settings.deleteHistory.sendedToken")}</span>
                                )}
                                {step === "done" && (
                                    <span>{t("profile.settings.deleteHistory.confirmationErased")}</span>
                                )}
                            </div>
                        ),

                        render: () => (
                            <div className="api-actions">

                                {/* Step 1 - Request Token */}
                                {step === "idle" && (
                                    <SubmitButton
                                        onClick={async () => {
                                            setStep("sending");
                                            const ok = await fetchRequestTokenDelete();
                                            if (ok) setStep("waitingToken");
                                            else setStep("idle");
                                        }}
                                        type="submit"
                                    >
                                        {t("profile.settings.deleteHistory.button.label")}
                                    </SubmitButton>
                                )}

                                {/* Step 2 - Enter Token && Confirm Token*/}
                                {step === "waitingToken" && (
                                    <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                                        <AuthTextField
                                            label={t("profile.settings.deleteHistory.placeholder")}
                                            type="text"
                                            passwordToggle={false}
                                            value={myToken}
                                            onChange={(e) => setMyToken(e.target.value)}
                                            rules={{ required: true, minLength: 6, maxLength: 6 }}
                                            onValidChange={setIsValidTextField}
                                        />

                                        <SubmitButton
                                            onClick={async () => {
                                                if (!myToken.trim()) return;
                                                setStep("verifying");
                                                const ok = await fetchVerifMyTokenDelete(myToken);
                                                console.log("Token verification result:", ok);
                                                setStep(ok ? "done" : "waitingToken");
                                            }}
                                            type="submit"
                                            disabled={!isValidTextField}
                                        >
                                            {t("profile.settings.deleteHistory.button.label_2")}
                                        </SubmitButton>
                                    </div>
                                )}
                            </div>
                        )
                    }
                ]}
            />

            {/* API Section */}
            <SettingsBlock
                icon={<APIIcon fontSize="small" style={{ color: "#9D4EDD" }} />}
                title={t("profile.api.title")}
                sections={[
                    {
                        type: "custom",
                        label: (
                            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                                {t("profile.api.comment")}
                                <a
                                    className="api-link"
                                    href={`${API_BASE_URL}/public-api-docs#/`}
                                    target="_blank"
                                    rel="noreferrer"
                                >
                                    {t("profile.api.swaggerLinkText")}
                                </a>

                                {loadingKeys && <div>{t("loading.message")}</div>}

                                {apiKeys.length === 0 && (
                                    <span className="muted">{t("profile.api.noKeys")}</span>
                                )}
                            </div>
                        ),
                        render: () => (
                            <div className="api-actions">
                                <SubmitButton onClick={() => createKey("default")} type="submit">
                                    {t("profile.api.button.newKey")}
                                </SubmitButton>
                            </div>
                        )
                    },

                    // Only include this section if there are keys
                    ...(apiKeys.length !== 0
                        ? [
                            {
                                type: "apiRow" as const,
                                render: () => (
                                    <div className="api-keys">
                                        <ul className="keys-list">
                                            {apiKeys.map(k => (
                                                <li key={k.id} className="key-card">
                                                    <div className="key-info">
                                                        <div className="key-prefix">{k.prefix ? k.prefix : ""}...</div>
                                                        <div className="key-date">
                                                            {t("profile.api.list.createdAt", {
                                                                date: new Date(k.createdAt).toLocaleString()
                                                            })}
                                                        </div>
                                                    </div>
                                                    <SubmitButton
                                                        onClick={() => setConfirmDelete(k)}
                                                        type="danger"
                                                    >
                                                        {t("profile.api.button.revoke")}
                                                    </SubmitButton>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )
                            }
                        ]
                        : [])
                ]}
            />


            {showNewKeyModal && (
                <ApiModal
                    variant="created"
                    newKeyValue={newKeyValue}
                    onCopy={() => copyKeyToClipboard(newKeyValue)}
                    onCopyAndClose={() => { copyKeyToClipboard(newKeyValue); setShowNewKeyModal(false); setNewKeyValue(null); }}
                />
            )}

            {confirmDelete && (
                <ApiModal
                    variant="revoke"
                    onCancel={() => setConfirmDelete(null)}
                    onConfirm={() => revokeKey(confirmDelete.id)}
                />
            )}

            <button className="logout" onClick={onLogout}>
                <LogOutIcon fontSize="small" />
                {t("profile.button.logout")}
            </button>
        </div>
    );
};

export default ProfilePageSettings;
