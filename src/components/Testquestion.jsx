import React, { useEffect, useState } from 'react';
import '../styles/testquestion.scss';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { getBaseUrl } from '../config';
import { getStageStatus, markStageSent, isStageSent } from '../progressStore';
import TestResults from './TestResults';

const quizzCountOf = (act) => {
    let n = 0;
    while (act['Q' + (n + 1)] != null && act['Q' + (n + 1)] !== '') n++;
    return n;
};

const Testquestion = ({playTime}) => {
    const [actQuestion, setActQuestion] = useState(0);
    const [puntuaciont, setPuntuaciont] = useState(0);
    const [isFinisht, setIsFinisht] = useState(false);
    const [responsett, setResponsett] = useState(null);
    const [selectedAnswers, setSelectedAnswers] = useState([]);
    const [answersDetail, setAnswersDetail] = useState([]);
    const [activityCompleted, setActivityCompleted] = useState(false);
    const [saveError, setSaveError] = useState('');

    const navigate = useNavigate();

    const normalizeId = (v) => String(v ?? '').trim().toUpperCase();

    useEffect(() => {
        if (!playTime) {
            return;
        }
        const info_questiont = JSON.parse(localStorage.getItem("materia"));
        if (!info_questiont) {
            return;
        }
        const id_tstudet = info_questiont.id_actividad;
        const handleBeforeUnload = (e) => {
            e.preventDefault();
            e.returnValue = '¿Seguro que quieres recargar la página?';
        };
        const info_acivity = JSON.parse(localStorage.getItem("materia"));
        const id_acivity = info_acivity.id_actividad;

        const verifyAndLoad = async () => {
            try {
                const response = await axios({
                    method: 'post',
                    url: `${getBaseUrl()}/loadActivity`,
                    data: {
                        id_actividad: id_tstudet,
                    }
                });
                const activityData = response.data.activity || response.data;
                const examCount = Array.isArray(activityData.questions) ? activityData.questions.length : 0;
                const qCount = quizzCountOf(activityData);
                const status = await getStageStatus(id_acivity, qCount, examCount);
                if (status.examen) {
                    setActivityCompleted(true);
                    return;
                }
                setResponsett(activityData);
            } catch (error) {
            }
        };
        verifyAndLoad();

        window.addEventListener('beforeunload', handleBeforeUnload);

        return () => {
            window.removeEventListener('beforeunload', handleBeforeUnload);
        }
    }, [playTime]);

    function handleAnswSubmit(isCorrect, e) {
        if (e) {
            setActQuestion(actQuestion + 1);

            const selectedAnswerId = normalizeId(e.target.id);
            const currentQ = responsett?.questions[actQuestion];
            const selectedOption = currentQ?.options?.find(o => normalizeId(o.id) === selectedAnswerId);
            const correctOption = currentQ?.options?.find(o => normalizeId(o.id) === normalizeId(currentQ?.correct));

            setAnswersDetail((prev) => [...prev, {
                question: currentQ?.question || '',
                selected: selectedOption?.question || selectedAnswerId || 'Sin respuesta',
                correctAnswer: correctOption?.question || currentQ?.correct || '',
                retro: currentQ?.retro || '',
                isCorrect: !!isCorrect
            }]);

            setSelectedAnswers([...selectedAnswers, selectedAnswerId]);

            if (isCorrect) {
                setPuntuaciont(puntuaciont + 1);
            }

            if (actQuestion >= responsett?.questions.length - 1) {
                setIsFinisht(true);
            }
        }
    }

    useEffect(() => {
        if (!isFinisht) return;
        const info_acivity = JSON.parse(localStorage.getItem("materia"));
        const id_student = JSON.parse(localStorage.getItem("login"));
        if (!info_acivity || !id_student) return;
        const id_acivity = info_acivity.id_actividad;
        const id_students = id_student.student.id_estudiante;

        const noteTest = ((puntuaciont * 5) / (responsett?.questions?.length || 1));
        if (!isStageSent(id_students, id_acivity, 'exam')) {
            axios({
                method: 'post',
                url: `${getBaseUrl()}/createEventos`,
                data: {
                    id_estudiante: id_students,
                    id_actividad: id_acivity,
                    check_fin: 1,
                    answers: selectedAnswers,
                    score_Ea: noteTest
                }
            }).then((response) => {
                markStageSent(id_students, id_acivity, 'exam');
                setSaveError('');
            }).catch((error) => {
                setSaveError('No se pudieron guardar tus respuestas del examen. Revisa tu conexión e inténtalo de nuevo.');
            });
        }

        axios({
            method: 'post',
            url: `${getBaseUrl()}/loadEvento`,
            data: {
                id_estudiante: id_students,
                id_actividad: id_acivity,
            }
        }).then((responseq) => {
            const returned = responseq.data;
            if (returned && String(returned.id_actividad) === String(id_acivity)) {
                localStorage.setItem("metricaq", JSON.stringify(returned));
            }
        }).catch((error) => {
        });
    }, [isFinisht, puntuaciont, responsett?.questions?.length, selectedAnswers]);

     if (activityCompleted) {
        return (
            <main className='test-container'>
                <div className='up-cont'></div>
                <h3 className="titulo-result">Actividad completada</h3>
                <h1 className="titulo-end">Ya has finalizado esta actividad. Puedes continuar en "Mis Materias".</h1>
                <button onClick={() => navigate("/mySubjects")} className='pick-btn'>Mis Materias</button>
            </main>
        );
    }

    if (isFinisht) {
        const total = responsett?.questions?.length || 1;
        const nota = (puntuaciont * 5) / total;
        return (
            <div>
                {saveError && <p className="save-error">{saveError}</p>}
                <TestResults
                    score={puntuaciont}
                    total={total}
                    nota={nota}
                    answersDetail={answersDetail}
                />
            </div>
        );
    }

    return (
        <>
            {actQuestion < responsett?.questions.length ? (
                <div className='test-container'>
                    <div className='up-cont'>
                        <div className='numero-pregunta'>
                            <span>Pregunta {actQuestion + 1}</span>
                        </div>
                        <div className='titulo-pregunta'>
                            <h3>{responsett?.questions[actQuestion].question}</h3>
                        </div>
                    </div>
                    <div className='down-cont'>
                        {responsett?.questions[actQuestion].options.map((option, optionIndex) => (
                            <button
                                key={optionIndex}
                                id={option.id}
                                onClick={(e) => handleAnswSubmit(normalizeId(option.id) === normalizeId(responsett?.questions[actQuestion].correct), e)}
                            >
                                {option.question}
                            </button>
                        ))}
                    </div>
                </div>
            ) : (
                <div>
                    {/* Puedes mostrar un mensaje o realizar una acción aquí */}
                </div>
            )}
        </>
    )
}

export default Testquestion;
