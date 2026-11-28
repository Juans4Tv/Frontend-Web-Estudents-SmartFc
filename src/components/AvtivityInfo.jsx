import React, { useEffect, useState } from 'react';
import '../styles/matterinfo.scss';
import axios from 'axios';
import { getBaseUrl } from '../config';
import { getActivityProgress } from '../progressStore';
import { useNavigate } from 'react-router-dom';

const normalizeList = (data) => {
  if (Array.isArray(data)) return data;
  if (data && Array.isArray(data.data)) return data.data;
  if (data && Array.isArray(data.eventos)) return data.eventos;
  return [];
};

const flagOn = (value) => value === 1 || value === '1' || value === true;

const availableStages = (act) => {
  const stages = [];
  if (flagOn(act.video)) stages.push('video');
  if (act['Q1'] != null && act['Q1'] !== '') stages.push('quizz');
  if (Array.isArray(act.questions) && act.questions.length > 0) stages.push('examen');
  if (flagOn(act.taller)) stages.push('taller');
  return stages;
};

const quizzCount = (act) => {
  let n = 0;
  while (act['Q' + (n + 1)] != null && act['Q' + (n + 1)] !== '') n++;
  return n;
};

const examCount = (act) => (Array.isArray(act.questions) ? act.questions.length : 0);

const LABELS = { video: 'Video visto', quizz: 'Quizz realizado', examen: 'Examen realizado', taller: 'Taller/PDF' };

export const AvtivityInfo = () => {

    const [response, setresponse] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const navigate = useNavigate();

    useEffect(() => {
        const loadProgress = async () => {
            try {
                const loginData = JSON.parse(localStorage.getItem("login"));
                if (!loginData?.student) {
                    setLoading(false);
                    return;
                }
                const id_estudiante = loginData.student.id_estudiante;
                const id_colegio = loginData.student.id_colegio;
                const id_grado = loginData.student.grado_estudiante;
                const infoSubject = JSON.parse(localStorage.getItem("infosubject"));
                const id_materia = infoSubject?.id_materiaActiva || '';

                const eventsRes = await axios.post(`${getBaseUrl()}/generateMetrica`, { id_estudiante });
                const events = normalizeList(eventsRes.data);

                const answersByActivity = {};
                const flagsByActivity = {};
                events.forEach(ev => {
                    if (!ev || ev.id_actividad == null) return;
                    if (ev.oculto === 1) return;
                    const key = String(ev.id_actividad);
                    if (Array.isArray(ev.answers) && ev.answers.length > 0) {
                        if (!answersByActivity[key]) answersByActivity[key] = {};
                        answersByActivity[key][ev.answers.length] = ev.answers;
                    }
                    if (!flagsByActivity[key]) flagsByActivity[key] = {};
                    ['check_answer', 'check_fin', 'check_video', 'check_download'].forEach(f => {
                        if (flagOn(ev[f])) flagsByActivity[key][f] = 1;
                    });
                });

                const controller = new AbortController();
                const timeout = setTimeout(() => controller.abort(), 10000);
                let activities = [];
                try {
                    const activitiesRes = await axios.post(`${getBaseUrl()}/loadAllActivitiesMovil`, {
                        id_colegio, id_grado, id_materia
                    }, { signal: controller.signal });
                    activities = normalizeList(activitiesRes.data);
                } catch (err) {
                    activities = [];
                } finally {
                    clearTimeout(timeout);
                }

                let items;
                if (activities.length > 0) {
                    items = activities
                        .filter(act => act.id_actividad)
                        .map(act => {
                            const key = String(act.id_actividad);
                            const answersByLen = answersByActivity[key] || {};
                            const flags = flagsByActivity[key] || {};
                            const local = getActivityProgress(act.id_actividad);
                            const available = availableStages(act);
                            const done = [];
                            if (available.includes('video') && (flagOn(local.check_video) || flagOn(flags.check_video))) done.push('video');
                            if (available.includes('quizz') && quizzCount(act) > 0 &&
                                (flagOn(local.check_answer) || flagOn(flags.check_answer) || answersByLen[quizzCount(act)])) done.push('quizz');
                            if (available.includes('examen') && examCount(act) > 0 &&
                                (flagOn(local.check_fin) || flagOn(flags.check_fin) || answersByLen[examCount(act)])) done.push('examen');
                            if (available.includes('taller') && (flagOn(local.check_download) || flagOn(flags.check_download))) done.push('taller');
                            const completado = available.length > 0 ? Math.round((done.length / available.length) * 100) : 0;
                            return {
                                id_actividad: act.id_actividad,
                                titulo_actividad: act.titulo_actividad || `Actividad ${act.id_actividad}`,
                                completado,
                                available,
                                done
                            };
                        });
                } else {
                    items = Object.keys(answersByActivity).map(key => ({
                        id_actividad: key,
                        titulo_actividad: `Actividad ${key}`,
                        completado: 0,
                        available: [],
                        done: []
                    }));
                }

                setresponse(items);
            } catch (err) {
                setError('Error al cargar el progreso');
            } finally {
                setLoading(false);
            }
        };
        loadProgress();
    }, []);

    if (loading) return <p className='txt-welcome'>Cargando progreso...</p>;
    if (error) return <p className='txt-welcome'>{error}</p>;

    return (
        <>
            {response.length === 0 && (
                <div className='matterInfo'>
                    <p className='txt-welcome'>Aún no hay actividades registradas. Ve el video, realiza el quizz y el examen para ver tu progreso.</p>
                </div>
            )}
            {response.map((progress, indexp) => (
                <div
                    className='matterInfo'
                    key={progress.id_actividad || indexp}
                    style={progress.done.length === 0 ? { cursor: 'default', opacity: 0.7 } : {}}
                    onClick={progress.done.length > 0 ? () => navigate(`/retroalimentacion?id=${progress.id_actividad}`) : undefined}
                >
                    <h2>Actividad: {progress.titulo_actividad} </h2>
                    {progress.done.length > 0 && (
                        <p>Completado: {progress.done.map(s => LABELS[s]).join(' · ')}</p>
                    )}
                    <div className='progressContainer'>
                        <span className='progressText'>{`${progress.completado}%`}</span>
                        <div className='progressBar'>
                            <div className='progressFill' style={{ width: `${progress.completado}%` }} />
                        </div>
                    </div>
                </div>
            ))}
        </>
    );
}
export default AvtivityInfo;
