import React from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/results.scss';

const TestResults = ({ score, total, nota, answersDetail }) => {
    const navigate = useNavigate();
    const percentage = total > 0 ? Math.round((score / total) * 100) : 0;

    return (
        <main className='results-container'>
            <div className='results-header'>
                <h3 className='results-title'>Resultado del Examen</h3>
                <p className='results-score-text'>
                    Obtuviste {score} de {total} respuestas correctas
                </p>
                <p className='results-note'>Nota: {nota.toFixed(1)}</p>
                <div className='results-bar-container'>
                    <div className='results-bar-fill' style={{ width: `${percentage}%` }} />
                </div>
            </div>

            <div className='results-list'>
                {answersDetail.map((item, index) => (
                    <div
                        key={index}
                        className={`results-question-card ${item.isCorrect ? 'correct' : 'incorrect'}`}
                    >
                        <div className='results-question-number'>
                            Pregunta {index + 1}
                            <span
                                className={`results-badge ${item.isCorrect ? 'correct' : 'incorrect'}`}
                                style={{ marginLeft: '8px' }}
                            >
                                {item.isCorrect ? 'Correcta' : 'Incorrecta'}
                            </span>
                        </div>
                        <div className='results-question-text'>{item.question}</div>
                        <div className='results-answer'>
                            <span className='results-answer-label'>Tu respuesta:</span>
                            <span>{item.selected || 'Sin respuesta'}</span>
                        </div>
                        {!item.isCorrect && (
                            <div className='results-answer'>
                                <span className='results-answer-label'>Respuesta correcta:</span>
                                <span style={{ fontWeight: 600 }}>{item.correctAnswer}</span>
                            </div>
                        )}
                        {item.retro && (
                            <div className='results-retro'>
                                <div className='results-retro-label'>Retroalimentación:</div>
                                {item.retro}
                            </div>
                        )}
                    </div>
                ))}
            </div>

            <button onClick={() => navigate("/mySubjects")} className='results-btn'>
                Volver a mis materias
            </button>
        </main>
    );
};

export default TestResults;
