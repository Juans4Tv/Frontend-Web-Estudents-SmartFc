import React from 'react';
import { normalizeAnswer } from '../utils/answers';

const RetroExamen = ({ questions, selectedAnswers, score }) => {
    if (!Array.isArray(questions) || questions.length === 0) return null;

    return (
        <div className='retro-section'>
            <div className='retro-section-header'>
                <h3 className='retro-section-title'>Examen</h3>
                <span className='retro-section-score'>Nota: {score != null ? score.toFixed(1) : '-'}</span>
            </div>
            {questions.map((q, i) => {
                const selectedId = normalizeAnswer(selectedAnswers[i]);
                const correctId = normalizeAnswer(q.correct);
                const isCorrect = selectedId !== '' && selectedId === correctId;
                const selectedOption = q.options?.find(o => normalizeAnswer(o.id) === selectedId)
                    || q.options?.find(o => normalizeAnswer(o.question) === normalizeAnswer(selectedAnswers[i]));
                const correctOption = q.options?.find(o => normalizeAnswer(o.id) === correctId);

                return (
                    <div key={i} className={`retro-question ${isCorrect ? 'correct' : 'incorrect'}`}>
                        <div className='retro-question-header'>
                            <span className='retro-question-number'>Pregunta {i + 1}</span>
                            <span className={`retro-badge ${isCorrect ? 'correct' : 'incorrect'}`}>
                                {isCorrect ? 'Correcta' : 'Incorrecta'}
                            </span>
                        </div>
                        <div className='retro-question-text'>{q.question}</div>
                        <div className='retro-answer-row'>
                            <span className='retro-answer-label'>Tu respuesta:</span>
                            <span>{selectedOption?.question || 'Sin respuesta'}</span>
                        </div>
                        {!isCorrect && (
                            <div className='retro-answer-row'>
                                <span className='retro-answer-label'>Respuesta correcta:</span>
                                <span className='retro-answer-correct'>{correctOption?.question || 'Sin respuesta'}</span>
                            </div>
                        )}
                        {q.retro && (
                            <div className='retro-text'>
                                <div className='retro-text-label'>Retroalimentación:</div>
                                {q.retro}
                            </div>
                        )}
                    </div>
                );
            })}
        </div>
    );
};

export default RetroExamen;
