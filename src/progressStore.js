import axios from 'axios';
import { getBaseUrl } from './config';

const KEY = 'smartfc_progress';

const getProgressMap = () => {
    try {
        return JSON.parse(localStorage.getItem(KEY)) || {};
    } catch (e) {
        console.error('[progressStore] error leyendo:', e);
        return {};
    }
};

const save = (map) => {
    try {
        localStorage.setItem(KEY, JSON.stringify(map));
    } catch (e) {
        console.error('[progressStore] error guardando:', e);
    }
};

const keyOf = (id_actividad) => String(id_actividad);

export const getActivityProgress = (id_actividad) => {
    return getProgressMap()[keyOf(id_actividad)] || {};
};

export const markVideoSeen = (id_actividad) => {
    const map = getProgressMap();
    map[keyOf(id_actividad)] = { ...map[keyOf(id_actividad)], check_video: 1 };
    save(map);
};

export const markTaller = (id_actividad) => {
    const map = getProgressMap();
    map[keyOf(id_actividad)] = { ...map[keyOf(id_actividad)], check_download: 1 };
    save(map);
};

export const getStageStatus = async (id_actividad, quizzCount, examCount) => {
    const key = String(id_actividad);
    const loginData = JSON.parse(localStorage.getItem("login"));
    const id_estudiante = loginData && loginData.student && loginData.student.id_estudiante;
    if (!id_estudiante) return { quizz: false, examen: false };

    let events = [];
    try {
        const res = await axios.post(`${getBaseUrl()}/generateMetrica`, { id_estudiante });
        const data = res.data;
        events = Array.isArray(data) ? data : (Array.isArray(data.eventos) ? data.eventos : []);
    } catch (e) {
        console.error('[progressStore] getStageStatus error:', e);
        return { quizz: false, examen: false };
    }

    const status = { quizz: false, examen: false };
    events.forEach(ev => {
        if (!ev || ev.id_actividad == null) return;
        if (String(ev.id_actividad) !== key) return;
        if (!Array.isArray(ev.answers) || ev.answers.length === 0) return;
        const n = ev.answers.length;
        if (examCount > 0 && n === examCount) {
            status.examen = true;
            if (quizzCount > 0 && quizzCount === examCount) status.quizz = true;
        } else if (quizzCount > 0) {
            status.quizz = true;
        }
    });

    return status;
};
