import React, { useState } from 'react';
import { getBaseUrl } from '../config';
import { resolveMediaUrl } from '../utils/mediaUrl';

const RetroTaller = ({ urlretrotaller }) => {
    const [showPdf, setShowPdf] = useState(false);

    if (!urlretrotaller) return null;

    const fullUrl = resolveMediaUrl(urlretrotaller, getBaseUrl());
    if (!fullUrl) return null;

    return (
        <div className='retro-section'>
            <div className='retro-section-header'>
                <h3 className='retro-section-title'>Taller</h3>
            </div>
            {!showPdf ? (
                <div style={{ textAlign: 'center' }}>
                    <p style={{ color: 'var(--text-secondary)', marginBottom: 'var(--space-4)', fontSize: 'var(--text-sm)' }}>
                        Haz clic en el botón para ver la retroalimentación del taller.
                    </p>
                    <button className='retro-taller-btn' onClick={() => setShowPdf(true)}>
                        Ver retroalimentación del taller
                    </button>
                </div>
            ) : (
                <div>
                    <button
                        className='retro-taller-btn'
                        style={{ marginBottom: 'var(--space-4)' }}
                        onClick={() => setShowPdf(false)}
                    >
                        Ocultar PDF
                    </button>
                    <iframe
                        title="Retroalimentación del taller"
                        className='retro-taller-iframe'
                        src={fullUrl}
                    />
                </div>
            )}
        </div>
    );
};

export default RetroTaller;
