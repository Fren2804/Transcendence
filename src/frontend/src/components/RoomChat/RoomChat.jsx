import React from 'react';
import './RoomChat.css';
import { useTranslation } from "react-i18next";

export default function RoomChat({messages, newMessage, onMessageChange, onSendMessage})
{
  const { t } = useTranslation();
    return (
        <section className="chat-container">
          <div className="chat-messages">
            {messages.map((m) => (
              <div key={m.id} className="chat-bubble">
                <span className="chat-user">{m.user}:</span> {m.text}
              </div>
            ))}
          </div>

          {/*we use form so that if you click enter it sends it without needing to code onKeyDown*/}
          <form className="chat-input-area" onSubmit={onSendMessage}>
            <input
              type="text"
              placeholder={t('roomChat.placeholder')}
              value={newMessage}
              onChange={(e) => onMessageChange(e.target.value)}
            />
            <button type="submit">{t('roomChat.send')}</button>
          </form>
        </section>
    );
}
