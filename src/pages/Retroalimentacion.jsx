import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { getBaseUrl } from '../config';
import Header from '../components/Header';
import RetroQuiz from '../components/RetroQuiz';
import RetroExamen from '../components/RetroExamen';
import RetroTaller from '../components/RetroTaller';
import { letterToIndex, answerIndexFromList, normalizeAnswer } from '../utils/answers';
import '../styles/retroalimentacion.scss';

const quizzCountOf = (act) => {
    let n = 0;
    while (act['Q' + (n + 1)] != null && act['Q' + (n + 1)] !== '') n++;
    return n;
};

const normalizeList = (data) => {
    if (Array.isArray(data)) return data;
    if (data && Array.isArray(data.data)) return data.data;
    if (data && Array.isArray(data.eventos)) return data.eventos;
    return [];
};

const normalizeAnswers = (val) => {
    if (Array.isArray(val)) return val;
    if (typeof val === 'string' && val.length > 0) return val.split(',').map(s => s.trim());
    return [];
};

const flagOn = (v) => v === 1 || v === '1' || v === true;

const quizAnswersFromEvent = (ev) => {
    if (!ev) return [];
    if (Array.isArray(ev.answers) && ev.answers.length > 0) return ev.answers;
    return [ev.check_a1, ev.check_a2, ev.check_a3].filter(v => v != null && v !== '');
};

const examAnswersFromEvent = (ev) => {
    if (!ev) return [];
    if (!Array.isArray(ev.answers) || ev.answers.length === 0) return [];
    const first = String(ev.answers[0] || '').trim();
    if (first.startsWith('{')) {
        try {
            return Object.values(JSON.parse(first));
        } catch (e) {
            return ev.answers;
        }
    }
    return ev.answers;
};

const Retroalimentacion = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const id_actividad = searchParams.get('id');

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [activity, setActivity] = useState(null);
    const [evento, setEvento] = useState({ quiz: null, exam: null });
    const [titulo, setTitulo] = useState('');

    useEffect(() => {
        if (!id_actividad) {
            setError('No se proporcionó una actividad para ver la retroalimentación.');
            setLoading(false);
            return;
        }

        const fetchData = async () => {
            try {
                const loginData = JSON.parse(localStorage.getItem('login'));
                if (!loginData?.student) {
                    setError('No hay sesión activa.');
                    setLoading(false);
                    return;
                }
                const id_estudiante = loginData.student.id_estudiante;
                const id_colegio = loginData.student.id_colegio;
                const id_grado = loginData.student.grado_estudiante;
                const infoSubject = JSON.parse(localStorage.getItem('infosubject'));
                const id_materia = infoSubject?.id_materiaActiva || '';

                const [activityRes, metricaRes, allActivitiesRes] = await Promise.all([
                    axios.post(`${getBaseUrl()}/loadActivity`, { id_actividad }),
                    axios.post(`${getBaseUrl()}/generateMetrica`, { id_estudiante }),
                    axios.post(`${getBaseUrl()}/loadAllActivitiesMovil`, { id_colegio, id_grado, id_materia })
                        .catch(() => ({ data: [] }))
                ]);

                const actData = activityRes.data.activity || activityRes.data;

                const allActs = normalizeList(allActivitiesRes.data);
                const fullAct = allActs.find(a => String(a.id_actividad) === String(id_actividad));

                const mergedData = { ...actData, ...(fullAct || {}) };
                setActivity(mergedData);
                setTitulo(mergedData.titulo_actividad || `Actividad ${id_actividad}`);

                const qCount = quizzCountOf(mergedData);
                const eCount = Array.isArray(mergedData.questions) ? mergedData.questions.length : 0;

                const events = Array.isArray(metricaRes.data)
                    ? metricaRes.data
                    : (Array.isArray(metricaRes.data?.eventos) ? metricaRes.data.eventos : []);

                const activityEvents = events.filter(
                    ev => ev && String(ev.id_actividad) === String(id_actividad) && ev.oculto !== 1
                );

                const eventTimestamp = (ev) => {
                    const idEvento = ev.id_evento || ev._id || '';
                    const parts = String(idEvento).split('_');
                    const ts = Number(parts[parts.length - 1]);
                    return isNaN(ts) ? 0 : ts;
                };

                const sorted = [...activityEvents].sort((a, b) => eventTimestamp(a) - eventTimestamp(b));

                let quizEvento = null;
                let examEvento = null;

                const withAnswers = sorted.filter(ev => {
                    const a = normalizeAnswers(ev.answers);
                    return a.length > 0;
                });

                const flagQuiz = sorted.find(ev => flagOn(ev.check_answer));
                const flagExam = sorted.find(ev => flagOn(ev.check_fin));

                if (qCount > 0 && eCount > 0 && qCount === eCount) {
                    if (flagQuiz) {
                        quizEvento = flagQuiz;
                    }
                    if (flagExam) {
                        examEvento = flagExam;
                    }
                    const isUsed = (ev) => ev === quizEvento || ev === examEvento;
                    if (!quizEvento) {
                        const matches = withAnswers.filter(ev => !isUsed(ev) && normalizeAnswers(ev.answers).length === qCount);
                        quizEvento = matches.length > 0 ? matches[0] : null;
                    }
                    if (!examEvento) {
                        const matches = withAnswers.filter(ev => !isUsed(ev) && normalizeAnswers(ev.answers).length === eCount);
                        examEvento = matches.length > 0 ? matches[matches.length - 1] : null;
                    }
                } else {
                    if (flagQuiz) {
                        quizEvento = flagQuiz;
                    }
                    if (flagExam) {
                        examEvento = flagExam;
                    }

                    if (!examEvento) {
                        const examMatches = withAnswers.filter(ev => normalizeAnswers(ev.answers).length === eCount);
                        if (examMatches.length > 0) {
                            examEvento = examMatches[examMatches.length - 1];
                        }
                    }

                    if (!quizEvento) {
                        const exactQuizMatches = withAnswers.filter(ev => normalizeAnswers(ev.answers).length === qCount);
                        if (exactQuizMatches.length > 0) {
                            const nonExam = exactQuizMatches.filter(ev => ev !== examEvento);
                            quizEvento = nonExam.length > 0 ? nonExam[0] : exactQuizMatches[0];
                        } else if (eCount === 0 && withAnswers.length > 0) {
                            quizEvento = withAnswers[withAnswers.length - 1];
                        }
                    }
                }

                setEvento({ quiz: quizEvento, exam: examEvento });
            } catch (err) {
                setError('Error al cargar la retroalimentación.');
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [id_actividad]);

    if (loading) {
        return (
            <>
                <Header />
                <div className='retro-page'>
                    <p className='retro-loading'>Cargando retroalimentación...</p>
                </div>
            </>
        );
    }

    if (error) {
        return (
            <>
                <Header />
                <div className='retro-page'>
                    <p className='retro-error'>{error}</p>
                    <button className='retro-back-btn' onClick={() => navigate('/activitys')}>
                        Volver a Mi progreso
                    </button>
                </div>
            </>
        );
    }

    const hasQuizz = activity && (activity['Q1'] != null && activity['Q1'] !== '');
    const hasExamen = activity && Array.isArray(activity.questions) && activity.questions.length > 0;
    const tallerUrl = activity?.urlretrotaller || activity?.urltaller || '';
    const hasTaller = !!tallerUrl;

    const quizzSelectedAnswers = quizAnswersFromEvent(evento?.quiz);
    const quizzScore = (() => {
        if (!activity || quizzSelectedAnswers.length === 0) return null;
        let correct = 0;
        let n = 1;
        while (activity['Q' + n] != null && activity['Q' + n] !== '') {
            const options = [
                activity['A' + n + '1'],
                activity['A' + n + '2'],
                activity['A' + n + '3'],
                activity['A' + n + '4']
            ];
            const correctIdx = letterToIndex(activity['CA' + n]);
            const selectedIdx = answerIndexFromList(options, quizzSelectedAnswers[n - 1]);
            if (correctIdx >= 0 && selectedIdx >= 0 && selectedIdx === correctIdx) {
                correct++;
            }
            n++;
        }
        const total = n - 1;
        return total > 0 ? (correct * 5) / total : null;
    })();

    const examenSelectedAnswers = examAnswersFromEvent(evento?.exam);
    const examenScore = (() => {
        if (!activity || !Array.isArray(activity.questions) || examenSelectedAnswers.length === 0) return null;
        let correct = 0;
        activity.questions.forEach((q, i) => {
            if (examenSelectedAnswers[i] == null || String(examenSelectedAnswers[i]).trim() === '') return;
            if (normalizeAnswer(examenSelectedAnswers[i]) === normalizeAnswer(q.correct)) correct++;
        });
        const total = activity.questions.length;
        return total > 0 ? (correct * 5) / total : null;
    })();

    const quizCompletadoSinDetalle = evento?.quiz && quizzSelectedAnswers.length === 0;
    const examenCompletadoSinDetalle = evento?.exam && examenSelectedAnswers.length === 0;

    const noRetro = !hasQuizz && !hasExamen && !hasTaller;
    const hasAnyAnswers = quizzSelectedAnswers.length > 0 || examenSelectedAnswers.length > 0;
    const hasAnyCompletion = !!evento?.quiz || !!evento?.exam;

    return (
        <>
            <Header />
            <div className='retro-page'>
                <div className='retro-page-header'>
                    <h1 className='retro-page-title'>Retroalimentación</h1>
                    <p className='retro-page-subtitle'>{titulo}</p>
                </div>

                {noRetro && (
                    <div className='retro-section'>
                        <p className='retro-empty'>Esta actividad no tiene retroalimentación disponible.</p>
                    </div>
                )}

                {!noRetro && !hasAnyAnswers && !hasAnyCompletion && !hasTaller && (
                    <div className='retro-section'>
                        <p className='retro-empty'>Aún no has respondido esta actividad. Realiza el quizz o examen para ver tu retroalimentación.</p>
                    </div>
                )}

                {hasQuizz && quizzSelectedAnswers.length > 0 && (
                    <RetroQuiz
                        activity={activity}
                        selectedAnswers={quizzSelectedAnswers}
                        score={quizzScore}
                    />
                )}

                {hasQuizz && quizCompletadoSinDetalle && (
                    <div className='retro-section'>
                        <div className='retro-section-header'>
                            <h3 className='retro-section-title'>Quizz</h3>
                        </div>
                        <p className='retro-empty'>Quizz completado — las respuestas detalladas no están disponibles.</p>
                    </div>
                )}

                {hasExamen && examenSelectedAnswers.length > 0 && (
                    <RetroExamen
                        questions={activity.questions}
                        selectedAnswers={examenSelectedAnswers}
                        score={examenScore}
                    />
                )}

                {hasExamen && examenCompletadoSinDetalle && (
                    <div className='retro-section'>
                        <div className='retro-section-header'>
                            <h3 className='retro-section-title'>Examen</h3>
                        </div>
                        <p className='retro-empty'>Examen completado — las respuestas detalladas no están disponibles.</p>
                    </div>
                )}

                {hasTaller && (
                    <RetroTaller urlretrotaller={tallerUrl} />
                )}

                <button className='retro-back-btn' onClick={() => navigate('/activitys')}>
                    Volver a Mi progreso
                </button>
            </div>
        </>
    );
};

export default Retroalimentacion;
