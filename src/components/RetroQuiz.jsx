import React from 'react';
import { letterToIndex, answerIndexFromList } from '../utils/answers';

const RetroQuiz = ({ activity, selectedAnswers, score }) => {
    const questions = [];
    let n = 1;
    while (activity['Q' + n] != null && activity['Q' + n] !== '') {
        questions.push({
            question: activity['Q' + n],
            options: [
                activity['A' + n + '1'],
                activity['A' + n + '2'],
                activity['A' + n + '3'],
                activity['A' + n + '4']
            ],
            correctIndex: letterToIndex(activity['CA' + n]),
            retro: activity['RQ' + n] || ''
        });
        n++;
    }

    if (questions.length === 0) return null;

    return (
        <div className='retro-section'>
            <div className='retro-section-header'>
                <h3 className='retro-section-title'>Quizz</h3>
                <span className='retro-section-score'>Nota: {score != null ? score.toFixed(1) : '-'}</span>
            </div>
            {questions.map((q, i) => {
                const selectedIndex = answerIndexFromList(q.options, selectedAnswers[i]);
                const isCorrect = selectedIndex >= 0 && selectedIndex === q.correctIndex;
                const selectedText = selectedIndex >= 0 ? (q.options[selectedIndex] || 'Sin respuesta') : 'Sin respuesta';
                const correctText = q.correctIndex >= 0 ? q.options[q.correctIndex] || 'Sin respuesta' : 'Sin respuesta';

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
                            <span>{selectedText}</span>
                        </div>
                        {!isCorrect && (
                            <div className='retro-answer-row'>
                                <span className='retro-answer-label'>Respuesta correcta:</span>
                                <span className='retro-answer-correct'>{correctText}</span>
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

export default RetroQuiz;
