import React, { useEffect, useRef, useState } from 'react';
import '../styles/myacc.scss';
import act from '../assets/logos/acdata.png';
import actxt from '../assets/logos/acdatatxt.png';
import axios from "axios";
import { getBaseUrl } from '../config';

const MyaccInfo = () => {
    const form = useRef(null);

    //const [schoolAcc, setschoolAcc] = useState([]);
    const [gradeAcc, setgradeAcc] = useState([]);
    const [name, setName] = useState('');
    const [lname, setLname] = useState('');
    const [grade, setGrade] = useState('');
    const [mail, setMail] = useState('');
    
    const [error, setError] = useState(" ");
    const [success, setSuccess] = useState(" ");



    const [formAcc, setFormAcc] = useState({
        nameAcc: '',
        lnameAcc: '',
        emailAcc: '',
        passwordAcc: '',
        cpasswordAcc: '',
        num: '',
        chosegrade: '',
        //choseSchool: ''
    });

    /* useEffect(() => {
        axios({
            method: 'get',
            url: 'http://45.231.184.246:3000/api/loadAllSchools',

        }).then(function (response) {
            setschoolAcc(response.data)
        }).catch(function (error) {
            console.log(error)
        })
    }, []) */
    useEffect(() => {
        axios({
            method: 'get',
            url: `${getBaseUrl()}/loadAllGrades`,

        }).then(function (response) {
            setgradeAcc(response.data)
        }).catch(function (error) {
        })
    }, [])

    const validarCampoAcc = (name, value, estado) => {
        const nameacc = /^[a-zA-Z]+(([',. -][a-zA-Z ])?[a-zA-Z]*)*$/;
        const lnameacc = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ]+(\s[a-zA-ZáéíóúÁÉÍÓÚñÑ]+)*$/;
        const emailacc = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
        const passacc = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,}$/;

        switch (name) {
            case 'nameAcc':
                if (value === '') return ['nameAcError', 'El nombre es obligatorio'];
                if (!nameacc.test(value)) return ['nameAcError', 'Por favor ingrese un nombre válido.'];
                return ['nameAcError', ''];
            case 'lnameAcc':
                if (value === '') return ['lnameAcError', 'El apellido es obligatorio'];
                if (!lnameacc.test(value)) return ['lnameAcError', 'Por favor ingrese un apellido válido.'];
                return ['lnameAcError', ''];
            case 'chosegrade':
                return ['gradeAccError', value === '' ? 'El grado es obligatorio.' : ''];
            case 'emailAcc':
                if (value === '') return ['emailAcError', 'El correo electrónico es obligatorio'];
                if (!emailacc.test(value)) return ['emailAcError', 'Por favor ingrese una dirección de correo electrónico válida.'];
                return ['emailAcError', ''];
            case 'passwordAcc':
                if (value === '') return ['passAcError', 'La contraseña es obligatoria'];
                if (!passacc.test(value)) return ['passAcError', 'Por favor ingrese una contraseña de 8 Caracteres, la menos un número y una letra.'];
                return ['passAcError', ''];
            case 'cpasswordAcc':
                if (value !== estado.passwordAcc) return ['cpasswordAccError', 'Las contraseñas no coinciden'];
                return ['cpasswordAccError', ''];
            default:
                return null;
        }
    };

    const aplicarErrorAcc = (res) => {
        if (!res) return;
        const [key, msg] = res;
        setFormAcc((prev) => ({ ...prev, [key]: msg }));
    };

    const validarConfirmAcc = (name, estado) => {
        if (name === 'passwordAcc' && estado.cpasswordAcc !== '') {
            aplicarErrorAcc(validarCampoAcc('cpasswordAcc', estado.cpasswordAcc, estado));
        }
    };

    const handleChange = (event) => {
        const { name, value } = event.target;
        const next = { ...formAcc, [name]: value };
        setFormAcc(next);
        aplicarErrorAcc(validarCampoAcc(name, value, next));
        validarConfirmAcc(name, next);
    };

    const handleBlur = (event) => {
        const { name, value } = event.target;
        const next = { ...formAcc, [name]: value };
        aplicarErrorAcc(validarCampoAcc(name, value, next));
        validarConfirmAcc(name, next);
    };
    useEffect(() => {
        const info_studiante = JSON.parse(localStorage.getItem("login"));
        if (!info_studiante.student) return
        const name_studet = info_studiante.student.nombre_estudiante;
        const lname_studet = info_studiante.student.apellido_estudiante;
        const grade_studet = info_studiante.student.grado_estudiante;
        const mail_studet = info_studiante.student.correo_electronico;

        //console.log(info_studiante.student.nombre_estudiante);

        if (info_studiante) {
            setName(name_studet);
        };
        if (info_studiante) {
            setLname(lname_studet);
        };
        if (info_studiante) {
            setGrade(grade_studet);
        };
if (info_studiante) {
            setMail(mail_studet);
        };

        setFormAcc({
            nameAcc: name_studet,
            lnameAcc: lname_studet,
            emailAcc: mail_studet,
            chosegrade: grade_studet,
            passwordAcc: '',
            cpasswordAcc: ''
        });


    }, []);


const handleSubmit = (event) => {
    event.preventDefault();
    const formDatar = new FormData(form.current);
    const data = {
        nameAcc: formDatar.get('nameAcc'),
        lnameAcc: formDatar.get('lnameAcc'),
        emailAcc: formDatar.get('emailAcc'),
        passwordAcc: formDatar.get('passwordAcc'),
        chosegrade: formDatar.get('chosegrade'),
        num: formDatar.get('num')
        /*choseSchool: formDatar.get('choseSchool'),
        */
    }
    const info_studiante = JSON.parse(localStorage.getItem("login"));
    if (!info_studiante.student) return
    const id_studet = info_studiante.student.id_estudiante;


    axios({
        method: 'post',
        url: `${getBaseUrl()}/uploadEstudiante`,
        data: {
            id_estudiante: id_studet,
            nombre_estudiante: data.nameAcc,
            apellido_estudiante: data.lnameAcc,
            correo_electronico: data.emailAcc, //Quitar esto para un get
            contrasena: data.passwordAcc || info_studiante.student.contrasena,
            grado_estudiante: data.chosegrade,
            curso_estudiante: data.num || info_studiante.student.curso_estudiante,
            nombre_usuario: info_studiante.student.nombre_usuario
        }
    }).then(function (response) {
        /*localStorage.setItem("myacc", JSON.stringify(response.data))
        window.location.reload()*/
        setSuccess("¡Datos actualizados! Para verificar los cambios cierre sesión y vuelva a ingresar")
        //console.log(response);
    }).catch(function (error) {
        setError(error.response.data);
    })
};

const btnatldisabled = () => {
    if (formAcc.nameAcError || formAcc.lnameAcError || formAcc.emailAcError || formAcc.passAcError || formAcc.cpasswordAccError || formAcc.gradeAccError) return (true);
    else if (formAcc.nameAcc === "" || formAcc.lnameAcc === "" || formAcc.emailAcc === "" || formAcc.chosegrade === "") return (true);
    else if ((formAcc.passwordAcc === "" && formAcc.cpasswordAcc !== "") || (formAcc.passwordAcc !== "" && formAcc.cpasswordAcc === "")) return (true);
    else return (false);
}
//console.log(formAcc);
return (
    <div className="myacc-container">
        <div className='imac'>
            <img src={actxt} alt="logo" className="mac-logotxt" ></img>

        </div>
        <div className='formacp'>
            <div className='info-studentchange'>
                <img src={act} alt="logo" className="ac-logo" ></img>
                <div className='txt-infochange'><label className='lnamechange'>Nombre</label><p className='namechange'> : {name} {lname}</p></div>
                <div className='txt-infochange'><label className='lnamechange'>Grado</label> <p className='namechange'> : {grade}</p></div>
                <div className='txt-infochange'><label className='lnamechange'>Email</label><p className='namechange'> : {mail}</p></div>

            </div>
            <div className='fomac'>
                <form action="/" className="form-acc" id="formAcc" ref={form} onSubmit={handleSubmit}>
                    <div className="inp-actname">
                        <input type="text" placeholder="Nombres" className="inp-actnametxt" id="nameAcc" name="nameAcc"
                            value={formAcc.nameAcc}
                            onChange={handleChange}
                            onBlur={handleBlur} />
                        <label htmlFor="name" className="nameact-lab" >Nombres</label>
                        {formAcc.nameAcError && (
                            <div className="error-message">{formAcc.nameAcError}</div>
                        )}
                    </div>
                    <div className="inp-actlname">
                        <input type="text" placeholder="Apellidos" className="inp-actlnametxt" name="lnameAcc"
                            value={formAcc.lnameAcc}
                            onChange={handleChange}
                            onBlur={handleBlur} />
                        <label htmlFor="apellidos" className="lnameact-lab" >Apellidos</label>
                        {formAcc.lnameAcError && (
                            <div className="error-message">{formAcc.lnameAcError}</div>
                        )}
                    </div>
                    <div className='sh-gr'>
                        <div className="inpact-sch">
                            <label htmlFor="grade" className="schact-lab" >Seleccione su curso:</label>
                            <select className="schact-ch" id="chosegrade" name="chosegrade"
                                value={formAcc.chosegrade}
                                onChange={handleChange}
                                onBlur={handleBlur}>
                                <option value="">Seleccione</option>
                                {gradeAcc.map((grade) => (
                                    <option key={grade.id_grado} value={grade.id_grado}>
                                        {grade.nombre_grado}
                                    </option>
                                ))}
                            </select>
                            {formAcc.gradeAccError && (
                                <div className="error-message">{formAcc.gradeAccError}</div>)}
                        </div>

                        {/* <div className="inpact-sch">
                            <label htmlFor="school" className="schact-lab" >Seleccione su colegio:</label>
                            <select className="schact-ch" id="choseSchool" name="choseSchool">
                                {schoolAcc.map((school) => (
                                    <option key={school.id} value={school.id}>
                                        {school.nombre_colegio}
                                    </option>
                                ))}
                            </select>
                        </div> */}
                    </div>
                    <div className="inp-emailact">
                        <input type="email" placeholder="Correo Electrónico" className="inp-emailtxtact" name="emailAcc"
                            value={formAcc.emailAcc}
                            onChange={handleChange}
                            onBlur={handleBlur} />
                        <label htmlFor="email" className="labelact" >Correo Electrónico</label>
                        {formAcc.emailAcError && (
                            <div className="error-message">{formAcc.emailAcError}</div>
                        )}
                    </div>
                    <div className="inp-passact">
                        <input type="password" placeholder="Contraseña" className="inp-passtxtact" name="passwordAcc"
                            value={formAcc.passwordAcc}
                            onChange={handleChange}
                            onBlur={handleBlur} />
                        <label htmlFor="password" className="labelcxact">Contraseña</label>
                        {formAcc.passAcError && (
                            <div className="error-message">{formAcc.passAcError}</div>
                        )}
                    </div>
                    <div className="inp-cpassact">
                        <input type="password" placeholder="Confirmar Contraseña" className="inp-cpasstxtact" name="cpasswordAcc"
                            value={formAcc.cpasswordAcc}
                            onChange={handleChange}
                            onBlur={handleBlur} />
                        <label htmlFor="password" className="clabelcxact">Confirmar contraseña</label>
                        {formAcc.cpasswordAccError && (
                            <div className="error-message">{formAcc.cpasswordAccError}</div>
                        )}
                    </div>
                    <button type="submit"
                        className="btnact"
                        disabled={btnatldisabled()}
                        onClick={handleSubmit}
                    >
                        Actualizar
                    </button> 
                    <div className="error-message">{error}</div>
                    <div className="success-message">{success}</div>

                </form>
            </div>
        </div>
    </div>
);
}

export default MyaccInfo;