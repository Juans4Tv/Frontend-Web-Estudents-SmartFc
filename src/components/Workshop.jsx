import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { getBaseUrl } from '../config';
import { useNavigate } from 'react-router-dom';
import { markTaller, markStageSent } from '../progressStore';
import { resolveMediaUrl } from '../utils/mediaUrl';
import '../styles/pdfWorkshop.scss';
import '../styles/global.scss';
import '../styles/modals.scss';


const Workshop = () => {
    const [responsew, setresponsew] = useState({ urltaller: '' });
    const navigate = useNavigate();

    useEffect(() => {
        const info_materia = JSON.parse(localStorage.getItem("materia"));
        if (!info_materia) {
            return;
        }
        const fullUrl = resolveMediaUrl(info_materia.urltaller, getBaseUrl());
        setresponsew({ urltaller: fullUrl || '' });
    }, [])

    useEffect(() => {
        const info_acivity = JSON.parse(localStorage.getItem("materia"));
        const id_student = JSON.parse(localStorage.getItem("login"));
        if (!info_acivity || !id_student) return;
         const id_acivity = info_acivity.id_actividad;
         const  id_students = id_student.student.id_estudiante
        markTaller(id_acivity);
        if (!markStageSent(id_students, id_acivity, 'taller')) {
            return;
        }
        axios({
            method: 'post',
            url: `${getBaseUrl()}/createEventos`,
            data:{
                id_estudiante: id_students,
                id_actividad: id_acivity,
                check_download: 1
            }
        }).then((response) => {
        }).catch((error) => {
        })
    }, [])


    return (
        <div className='pdfdi'>
            <div className='title-pdf'>
                <h2 className='pdf-title'>Aquí podrás encontrar el PDF de la actividad</h2>
                <p className="close-btn" onClick={() => navigate("/myCourses")}>X</p>
            </div>
            {responsew.urltaller ? (
                <iframe title="Visor de PDF"
                    src={responsew.urltaller}
                    width="80%"
                    height="700px" />
            ) : (
                <p>El PDF de esta actividad no está disponible.</p>
            )}
        </div>
    )
}

export default Workshop;