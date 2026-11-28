import React, { useEffect, useState } from 'react';
import '../styles/testquestion.scss';

import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { getBaseUrl } from '../config';
import { getStageStatus, markStageSent, isStageSent } from '../progressStore';
import QuizResults from './QuizResults';

const quizzCountOf = (act) => {
    let n = 0;
    while (act['Q' + (n + 1)] != null && act['Q' + (n + 1)] !== '') n++;
    return n;
};

const Quizzquestion = ({playTimeq}) => {
    const [acQuestion, setacQuestion] = useState(1);
    const [puntuacion, setpuntuacion] = useState(0);
    const [isFinish, setisFinish] = useState(false);
    const [responset, setresponset] = useState(null);
    const [preguntasLength, setPreguntasLength] = useState([])
    const [respuestas, setRespuestas] = useState([]);
    const [selectedAnswers, setSelectedAnswers] = useState([]);
    const [answersDetail, setAnswersDetail] = useState([]);
    const [alreadyDone, setAlreadyDone] = useState(false);
    const [saveError, setSaveError] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        if (!playTimeq) {
            return;
        }
        const info_question = JSON.parse(localStorage.getItem("materia"));
        if (!info_question) {
            return;
        }
        const id_qstudet = info_question.id_actividad;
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
                        id_actividad: id_qstudet,

                    }

                });
                const activityData = response.data.activity || response.data;
                const examCount = Array.isArray(activityData.questions) ? activityData.questions.length : 0;
                const qCount = quizzCountOf(activityData);
                const status = await getStageStatus(id_acivity, qCount, examCount);
                if (status.quizz) {
                    setAlreadyDone(true);
                    return;
                }
                setresponset(activityData)
                const r1 = activityData['A' + acQuestion + '1'];
                setRespuestas([r1, activityData['A' + acQuestion + '2'], activityData['A' + acQuestion + '3'], activityData['A' + acQuestion + '4']])
            } catch (error) {
            }
        };
        verifyAndLoad();
        window.addEventListener('beforeunload', handleBeforeUnload);

        return () => {
            window.removeEventListener('beforeunload', handleBeforeUnload);
        }

    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [playTimeq])

    /*response.answers = [{
        respuesta1: id
    }]*/






    function handleAnswSubmit(selectedIndex, e) {
        //puntuacion
        setacQuestion(acQuestion + 1);
        setPreguntasLength([...preguntasLength, responset['Q' + (acQuestion + 1)]])
        const valorCA = responset['CA' + acQuestion];
        const correctIndex = (() => {
            if (typeof valorCA === 'number') return valorCA - 1;
            const s = String(valorCA).trim().toUpperCase();
            if (/^[A-D]$/.test(s)) return s.charCodeAt(0) - 65;
            if (/^\d+$/.test(s)) return Number(s) - 1;
            return respuestas.findIndex(a => String(a).trim().toUpperCase() === s);
        })();
        const isCorrect = typeof selectedIndex === 'number' && selectedIndex >= 0 && selectedIndex === correctIndex;
        const selectedLetter = (typeof selectedIndex === 'number' && selectedIndex >= 0) ? 'ABCD'[selectedIndex] || '' : '';
        const selectedText = (typeof selectedIndex === 'number' && selectedIndex >= 0) ? respuestas[selectedIndex] || '' : '';
        const correctText = (typeof correctIndex === 'number' && correctIndex >= 0) ? respuestas[correctIndex] || '' : String(valorCA);
        const retroText = responset['RQ' + acQuestion] || '';
        setAnswersDetail((prev) => [...prev, {
            question: responset['Q' + acQuestion],
            selected: selectedText || selectedLetter,
            correctAnswer: correctText,
            retro: retroText,
            isCorrect
        }]);
        setSelectedAnswers((prev) => [...prev, selectedLetter]);
        if (responset['Q' + (acQuestion + 1)]) {
            setRespuestas([responset['A' + (acQuestion + 1) + '1'], responset['A' + (acQuestion + 1) + '2'], responset['A' + (acQuestion + 1) + '3'], responset['A' + (acQuestion + 1) + '4']])
        }
        else {
            setisFinish(true);
        }
        if (isCorrect) {
            setpuntuacion((prev) => prev + 1)
        };
    }

    useEffect(() => {
        if (!isFinish) return;
        const info_acivity = JSON.parse(localStorage.getItem("materia"));
        const id_student = JSON.parse(localStorage.getItem("login"));
        if (!info_acivity || !id_student) return;
        const id_acivity = info_acivity.id_actividad;
        const id_students = id_student.student.id_estudiante;
        const totalPreguntas = preguntasLength.length || 1;
        const noteQuizz = ((puntuacion * 5) / totalPreguntas);
        if (!isStageSent(id_students, id_acivity, 'quiz')) {
            axios({
                method: 'post',
                url: `${getBaseUrl()}/createEventos`,
                data: {
                    id_estudiante: id_students,
                    id_actividad: id_acivity,
                    check_answer: 1,
                    check_a1: selectedAnswers[0] || '',
                    check_a2: selectedAnswers[1] || '',
                    check_a3: selectedAnswers[2] || '',
                    answers: selectedAnswers
                }
            }).then((response) => {
                markStageSent(id_students, id_acivity, 'quiz');
                setSaveError('');
            }).catch((error) => {
                setSaveError('No se pudieron guardar tus respuestas del quizz. Revisa tu conexión e inténtalo de nuevo.');
            })
        }
        axios({
            method: 'post',
            url: `${getBaseUrl()}/loadEvento`,
            data: {
                id_estudiante: id_students,
                id_actividad: id_acivity
            }
        }).then((responseq) => {
            const returned = responseq.data;
            if (returned && String(returned.id_actividad) === String(id_acivity)) {
                localStorage.setItem("metricaq", JSON.stringify(returned));
            } else {
                const fallbackMetrica = { id_estudiante: id_students, id_actividad: id_acivity, paso: "5", score_a: noteQuizz };
                localStorage.setItem("metricaq", JSON.stringify(fallbackMetrica));
            }
        }).catch((error) => {
        })
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isFinish])

    if (alreadyDone) {
        return (
            <main className='test-container'>
                <div className='up-cont'></div>
                <h3 className="titulo-result">Actividad completada</h3>
                <h1 className="titulo-end">Ya realizaste el quizz de esta actividad. Solo puedes hacerlo una vez. Puedes continuar en "Mis Materias".</h1>
                <button onClick={() => navigate("/mySubjects")} className='pick-btn'>Mis Materias</button>
            </main>
        )
    }

    if (isFinish) {
        const totalPreguntas = preguntasLength.length || 1;
        const nota = (puntuacion * 5) / totalPreguntas;
        return (
            <div>
                {saveError && <p className="save-error">{saveError}</p>}
                <QuizResults
                    score={puntuacion}
                    total={preguntasLength.length}
                    nota={nota}
                    answersDetail={answersDetail}
                />
            </div>
        )
    }


    //console.log(preguntasLength.length)

    return (
        <div className='test-container'>
            {responset ? (
                <>
                    <div className='up-cont'>
                        <div className='numero-pregunta'>
                            <span>Pregunta {acQuestion}</span>
                        </div>
                        <div className='titulo-pregunta'>
                            <h3>{responset['Q' + acQuestion]}</h3>
                        </div>
                    </div>
                    <div className='down-cont'>
                        {respuestas.map((respuesta, i) => (
                            <button
                                key={i}
                                onClick={(e) => handleAnswSubmit(i, e)
                                }>
                                {respuesta}
                            </button>
                        ))}
                    </div>
                </>
            ) : (
                <p>Cargando preguntas...</p>
            )}
        </div>
    )
}

export default Quizzquestion;