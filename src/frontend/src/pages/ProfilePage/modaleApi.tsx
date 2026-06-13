import { useTranslation } from "react-i18next";
import SubmitButton from "@/components/Profile/Button/Button";
import "./modaleApi.css";

type ApiModalProps =
  | {
      variant: "created";
      newKeyValue: string | null;
      onCopy: () => void;
      onCopyAndClose: () => void;
    }
  | {
      variant: "revoke";
      onCancel: () => void;
      onConfirm: () => void;
    };

export default function ApiModal(props: ApiModalProps) {
  const { t } = useTranslation();

  return (
    <div className="modal-backdrop">
      <div className="modal">
        {props.variant === "created" ? (
          <>
            <h3>{t("profile.api.modal.created.title")}</h3>
            <p>{t("profile.api.modal.created.message")}</p>
            <pre className="new-key">{props.newKeyValue}</pre>
            <div className="modal-actions">
              <SubmitButton onClick={props.onCopy} type="submit">
                {t("profile.api.button.copy")}
              </SubmitButton>
              <SubmitButton onClick={props.onCopyAndClose} type="submit">
                {t("profile.api.button.copy_close")}
              </SubmitButton>
            </div>
          </>
        ) : (
          <>
            <h3>{t("profile.api.modal.revoke.title")}</h3>
            <p>{t("profile.api.modal.revoke.message")}</p>
            <div className="modal-actions">
              <SubmitButton onClick={props.onCancel} type="submit">
                {t("profile.api.button.cancel")}
              </SubmitButton>
              <SubmitButton onClick={props.onConfirm} type="danger">
                {t("profile.api.button.revoke")}
              </SubmitButton>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
