import React, { useEffect, useState } from 'react';
import '../styles/testquestion.scss';

import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { getBaseUrl } from '../config';
import { getStageStatus } from '../progressStore';

const quizzCountOf = (act) => {
    let n = 0;
    while (act['Q' + (n + 1)] != null && act['Q' + (n + 1)] !== '') n++;
    return n;
};

const Quizzquestion = ({playTimeq}) => {
    const [acQuestion, setacQuestion] = useState(1);
    const [puntuacion, setpuntuacion] = useState(0);
    const [isFinish, setisFinish] = useState(false);
    const [restTime, setrestTime] = useState(10);
    const [areDisable, setareDisable] = useState(false);
    const [responset, setresponset] = useState(null);
    const [preguntasLength, setPreguntasLength] = useState([])
    const [respuestas, setRespuestas] = useState([]);
    const [selectedAnswers, setSelectedAnswers] = useState([]);
    const [alreadyDone, setAlreadyDone] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        if (!playTimeq) {
            console.log('[Quizzquestion] playTimeq false, esperando...');
            return;
        }
        console.log('[Quizzquestion] playTimeq true, iniciando carga');
        const info_question = JSON.parse(localStorage.getItem("materia"));
        if (!info_question) {
            console.log('[Quizzquestion] No hay materia en localStorage');
            return;
        }
        const id_qstudet = info_question.id_actividad;
        console.log('[Quizzquestion] id_actividad:', id_qstudet);
        const handleBeforeUnload = (e) => {
            e.preventDefault();
            e.returnValue = '¿Seguro que quieres recargar la página?';
        };
        const info_acivity = JSON.parse(localStorage.getItem("materia"));
        const id_student = JSON.parse(localStorage.getItem("login"));
        const id_acivity = info_acivity.id_actividad;
        const id_students = id_student.student.id_estudiante;

        const verifyAndLoad = async () => {
            try {
                const response = await axios({
                    method: 'post',
                    url: `${getBaseUrl()}/loadActivity`,
                    data: {
                        id_actividad: id_qstudet,

                    }

                });
                console.log('[Quizzquestion] Actividad cargada:', response.data);
                const activityData = response.data.activity || response.data;
                const examCount = Array.isArray(activityData.questions) ? activityData.questions.length : 0;
                const qCount = quizzCountOf(activityData);
                const status = await getStageStatus(id_acivity, qCount, examCount);
                if (status.quizz) {
                    console.log('[Quizzquestion] Quizz ya realizado, bloqueando');
                    setAlreadyDone(true);
                    return;
                }
                console.log('[Quizzquestion] activityData keys:', Object.keys(activityData));
                console.log('[Quizzquestion] Datos quizz:', {
                    Q1: activityData['Q1'],
                    A11: activityData['A11'], A12: activityData['A12'], A13: activityData['A13'], A14: activityData['A14'],
                    CA1: activityData['CA1']
                });
                setresponset(activityData)
                const r1 = activityData['A' + acQuestion + '1'];
                console.log('[Quizzquestion] respuestas A11...A14:', r1, activityData['A12'], activityData['A13'], activityData['A14']);
                setRespuestas([r1, activityData['A' + acQuestion + '2'], activityData['A' + acQuestion + '3'], activityData['A' + acQuestion + '4']])

                axios({
                    method: 'post',
                    url: `${getBaseUrl()}/createEventos`,
                    data: {
                        id_estudiante: id_students,
                        id_actividad: id_acivity,
                        paso: "3"

                    }

                }).then((response) => {
                    console.log('[Quizzquestion] createEventos paso 3:', response.data);
                }).catch((error) => {
                    console.log('[Quizzquestion] error en createEventos paso 3:', error);
                })
            } catch (error) {
                console.log('[Quizzquestion] Error cargando actividad:', error);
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
        console.log('[Quizzquestion] Click:', { selectedIndex, clave: 'CA' + acQuestion, valor: valorCA, correctIndex, isCorrect });
        if (typeof selectedIndex === 'number' && selectedIndex >= 0) {
            setSelectedAnswers((prev) => [...prev, 'ABCD'[selectedIndex] || '']);
        }
        if (responset['Q' + (acQuestion + 1)]) {
            setRespuestas([responset['A' + (acQuestion + 1) + '1'], responset['A' + (acQuestion + 1) + '2'], responset['A' + (acQuestion + 1) + '3'], responset['A' + (acQuestion + 1) + '4']])
        }
        else {
            setisFinish(true);
        }
        setrestTime(10)
        if (isCorrect) {
            setpuntuacion((prev) => prev + 1)
        };
    }

    useEffect(() => {
        if(playTimeq){
        const intervalo = setInterval(() => {
            if (restTime > 0) setrestTime((prev) => prev - 1);
            if (restTime === 0) setareDisable(true);
        }, 1000);
        return () => clearInterval(intervalo);}
    }, [restTime, playTimeq]);

    useEffect(() => {
        if (!isFinish) return;
        const info_acivity = JSON.parse(localStorage.getItem("materia"));
        const id_student = JSON.parse(localStorage.getItem("login"));
        if (!info_acivity || !id_student) return;
        const id_acivity = info_acivity.id_actividad;
        const id_students = id_student.student.id_estudiante;
        const totalPreguntas = preguntasLength.length || 1;
        const noteQuizz = ((puntuacion * 5) / totalPreguntas);
        console.log('[Quizzquestion] Finalizando quizz, nota:', noteQuizz);
        axios({
            method: 'post',
            url: `${getBaseUrl()}/createEventos`,
            data: {
                id_estudiante: id_students,
                id_actividad: id_acivity,
                paso: "3"
            }
        }).then((response) => {
            console.log('[Quizzquestion] createEventos paso 3:', response.data);
        }).catch((error) => {
            console.log('[Quizzquestion] error paso 3:', error);
        })
        axios({
            method: 'post',
            url: `${getBaseUrl()}/createEventos`,
            data: {
                id_estudiante: id_students,
                id_actividad: id_acivity,
                paso: "5",
                score_a: noteQuizz,
                answers: selectedAnswers
            }
        }).then((response) => {
            console.log('[Quizzquestion] createEventos paso 5:', response.data);
        }).catch((error) => {
            console.log('[Quizzquestion] error paso 5:', error);
        })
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
                console.log('[Quizzquestion] metricaq guardado:', returned);
            } else {
                console.warn('[Quizzquestion] loadEvento devolvió otra actividad:', returned && returned.id_actividad, 'esperada:', id_acivity);
                const fallbackMetrica = { id_estudiante: id_students, id_actividad: id_acivity, paso: "5", score_a: noteQuizz };
                localStorage.setItem("metricaq", JSON.stringify(fallbackMetrica));
                console.log('[Quizzquestion] metricaq (fallback) guardado:', fallbackMetrica);
            }
        }).catch((error) => {
            console.log('[Quizzquestion] error loadEvento:', error);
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
        return (
            <main className='test-container'>
                <div className='up-cont'></div>
                <h3 className="titulo-result"> Obtuviste {puntuacion} de {preguntasLength.length}</h3>
                <button onClick={() => navigate("/mySubjects")} className='pick-btn'>Volver a mis materias</button>
            </main>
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
                                disabled={areDisable}
                                key={i}
                                onClick={(e) => handleAnswSubmit(i, e)
                                }>
                                {respuesta}
                            </button>
                        ))}
                        <div>
                            {!areDisable ? (
                                <span className='rest-time'>Tiempo restante: {restTime} </span>
                            ) : (
                                <div className='dt'>
                                    <p className='txt-t'>Se ha terminado tu tiempo, por favor da click en continuar.</p>
                                    <button className='ctn-btn'
                                        onClick={(e) => {
                                            setrestTime(10);
                                            setareDisable(false);
                                            handleAnswSubmit(-1, e)
                                        }}>
                                        Continuar
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </>
            ) : (
                <p>Cargando preguntas...</p>
            )}
        </div>
    )
}

export default Quizzquestion;