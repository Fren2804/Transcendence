import React from 'react';
import './PopUpRoomCard.css';
import { useTranslation } from "react-i18next";
import { ImageWithFallback } from '@/components/ImageWithFallback/ImageWithFallback';

export default function PopUpRoomCard({ name, cover}) {
    const { t } = useTranslation();
    return (
        <div className="card-container">
            <div className="image-card">
                <ImageWithFallback
                    src={cover}
                    alt="Room cover"
                />
            </div>
        </div>
    );
}
