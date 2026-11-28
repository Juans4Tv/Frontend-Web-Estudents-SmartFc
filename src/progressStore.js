import axios from 'axios';
import { getBaseUrl } from './config';

const KEY = 'smartfc_progress';
const SENT_KEY = 'smartfc_sent_stages';

const getProgressMap = () => {
    try {
        return JSON.parse(localStorage.getItem(KEY)) || {};
    } catch (e) {
        return {};
    }
};

const save = (map) => {
    try {
        localStorage.setItem(KEY, JSON.stringify(map));
    } catch (e) {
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

export const markStageSent = (id_estudiante, id_actividad, stage) => {
    const sent = JSON.parse(sessionStorage.getItem(SENT_KEY)) || {};
    const key = `${id_estudiante}:${id_actividad}:${stage}`;
    if (sent[key]) return false;
    sent[key] = true;
    sessionStorage.setItem(SENT_KEY, JSON.stringify(sent));
    return true;
};

export const isStageSent = (id_estudiante, id_actividad, stage) => {
    const sent = JSON.parse(sessionStorage.getItem(SENT_KEY)) || {};
    return !!sent[`${id_estudiante}:${id_actividad}:${stage}`];
};

export const purgeActivityProgress = (id_actividad) => {
    const key = keyOf(id_actividad);
    const map = getProgressMap();
    if (map[key]) {
        delete map[key];
        save(map);
    }
    try {
        const sent = JSON.parse(sessionStorage.getItem(SENT_KEY)) || {};
        const prefix = `:${key}:`;
        let changed = false;
        Object.keys(sent).forEach(sk => {
            if (sk.includes(prefix)) {
                delete sent[sk];
                changed = true;
            }
        });
        if (changed) sessionStorage.setItem(SENT_KEY, JSON.stringify(sent));
    } catch (e) {
    }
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
        return { quizz: false, examen: false };
    }

    const status = { quizz: false, examen: false };
    events.forEach(ev => {
        if (!ev || ev.id_actividad == null) return;
        if (ev.oculto === 1) return;
        if (String(ev.id_actividad) !== key) return;

        const flagOn = (v) => v === 1 || v === '1' || v === true;

        if (flagOn(ev.check_answer)) {
            status.quizz = true;
        }
        if (flagOn(ev.check_fin)) {
            status.examen = true;
        }
        if (Array.isArray(ev.answers)) {
            const nonEmpty = ev.answers.filter(a => a != null && String(a).trim() !== '');
            if (nonEmpty.length > 0) {
                if (examCount > 0) {
                    if (nonEmpty.length === examCount) status.examen = true;
                } else {
                    status.examen = true;
                }
                if (quizzCount > 0 && nonEmpty.length === quizzCount) status.quizz = true;
            }
        }
    });

    return status;
};
