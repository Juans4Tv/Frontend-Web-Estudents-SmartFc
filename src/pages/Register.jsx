import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import '../styles/register.scss';
import '../styles/global.scss';
import reglogo from '../assets/logos/regssma.png';
import { getBaseUrl } from '../config';


const Register = () => {

    const form = useRef(null);
    const navigate = useNavigate();
    const [schoolReg, setschoolReg] = useState([]);
    const [gradesReg, setgradesReg] = useState([]);
    const [error, setError] = useState(" ");
    const [successR, setSuccessR] = useState(" ");

    const [formReg, setFormReg] = useState({
        nameReg: '',
        lnameReg: '',
        emailReg: '',
        passwordReg: '',
        cpasswordReg: '',
        chosegrade: '',
        choseSchool: '',
        checkedreg: false

    });


    useEffect(() => {
        fetch(`${getBaseUrl()}/loadAllSchools`)
        .then(res => res.json())
        .then(data => {
            setschoolReg(data)
        }).catch(function (error) {
        })
    }, [])
    //console.log(schoolReg);

    useEffect(() => {
        fetch(`${getBaseUrl()}/loadAllGrades`)
        .then(res => res.json())
        .then(data => {
            setgradesReg(data)
        }).catch(function (error) {
        })
    }, [])

    const validarCampoReg = (name, value, estado) => {
        const namereg = /^[a-zA-Z]+(([',. -][a-zA-Z ])?[a-zA-Z]*)*$/;
        const lnamereg = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ]+(\s[a-zA-ZáéíóúÁÉÍÓÚñÑ]+)*$/;
        const emailreg = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
        const passreg = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,}$/;

        switch (name) {
            case 'nameReg':
                if (value === '') return ['nameRError', 'El nombre es obligatorio'];
                if (!namereg.test(value)) return ['nameRError', 'Por favor ingrese un nombre válido.'];
                return ['nameRError', ''];
            case 'lnameReg':
                if (value === '') return ['lnameRError', 'El apellido es obligatorio'];
                if (!lnamereg.test(value)) return ['lnameRError', 'Por favor ingrese un apellido válido.'];
                return ['lnameRError', ''];
            case 'chosegrade':
                return ['gradeRError', value === '' ? 'El grado es obligatorio.' : ''];
            case 'choseSchool':
                return ['schoolRError', value === '' ? 'El colegio es obligatorio.' : ''];
            case 'emailReg':
                if (value.trim() === '') return ['emailRError', 'El correo es obligatorio'];
                if (!emailreg.test(value)) return ['emailRError', 'Por favor ingrese una dirección de correo electrónico válida.'];
                return ['emailRError', ''];
            case 'passwordReg':
                if (value === '') return ['passRError', 'La contraseña es obligatoria'];
                if (!passreg.test(value)) return ['passRError', 'Por favor ingrese una contraseña de 8 Caracteres, la menos un número y una letra.'];
                return ['passRError', ''];
            case 'cpasswordReg':
                if (value !== estado.passwordReg) return ['cpasswordRegError', 'Las contraseñas no coinciden'];
                return ['cpasswordRegError', ''];
            case 'checkedreg':
                return ['checkedRegError', !value ? 'Debe aceptar los términos y condiciones' : ''];
            default:
                return null;
        }
    };

    const aplicarErrorReg = (res) => {
        if (!res) return;
        const [key, msg] = res;
        setFormReg((prev) => ({ ...prev, [key]: msg }));
    };

    const validarRelacionados = (name, estado) => {
        if (name === 'passwordReg' && estado.cpasswordReg !== '') {
            aplicarErrorReg(validarCampoReg('cpasswordReg', estado.cpasswordReg, estado));
        }
    };

    const handleChange = (event) => {
        const { name, value, checked } = event.target;
        const val = name === 'checkedreg' ? checked : value;
        const next = { ...formReg, [name]: val };
        setFormReg(next);
        aplicarErrorReg(validarCampoReg(name, val, next));
        validarRelacionados(name, next);
    };


const handleBlur = (event) => {
        const { name, value, checked } = event.target;
        const val = name === 'checkedreg' ? checked : value;
        const next = { ...formReg, [name]: val };
        aplicarErrorReg(validarCampoReg(name, val, next));
        validarRelacionados(name, next);
    };


    const handleSubmit = async (event) => {
        event.preventDefault();

        const formDatar = new FormData(form.current);
        const data = {
            nameReg: formDatar.get('nameReg'),
            lnameReg: formDatar.get('lnameReg'),
            emailReg: formDatar.get('emailReg'),
            passwordReg: formDatar.get('passwordReg'),
            choseSchool: formDatar.get('choseSchool'),
            chosegrade: formDatar.get('chosegrade')
        }

        try {
            const allStudents = await fetch(`${getBaseUrl()}/loadAllStudent`).then(r => r.json());
            const count = Array.isArray(allStudents) ? allStudents.length : 0;
            const id_estudiante = parseInt('' + data.choseSchool + (count + 1), 10);

            const res = await fetch(`${getBaseUrl()}/createEstudiante`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    id_estudiante,
                    tipo_usuario: 1,
                    nombre_estudiante: data.nameReg,
                    apellido_estudiante: data.lnameReg,
                    grado_estudiante: data.chosegrade,
                    curso_estudiante: 1,
                    id_colegio: data.choseSchool,
                    nombre_usuario: data.emailReg.toLowerCase(),
                    contrasena: data.passwordReg.toLowerCase(),
                    correo_electronico: data.emailReg.toLowerCase(),
                })
            });
            if (!res.ok) {
                const errData = await res.json().catch(() => ({}));
                throw new Error(errData.error || 'Error del servidor');
            }
            setSuccessR("Registro exitoso, ahora puedes iniciar sesion");
            setTimeout(() => navigate('/'), 2000);
        } catch (error) {
            setError(error.message);
        }
    };
    const btndisabled = () => {
        if (formReg.nameRError || formReg.lnameRError || formReg.emailRError || formReg.passRError || formReg.cpasswordRegError || formReg.checkedRegError || formReg.schoolRError || formReg.gradeRError) return (true);
        else if (formReg.nameReg === "" || formReg.lnameReg === '' || formReg.emailReg === "" || formReg.passwordReg === "" || formReg.cpasswordReg === "" || formReg.chosegrade === "" || formReg.choseSchool === "") return (true);
        else return (false);
    }
    //console.log(formReg);
    return (
        <div className="Bottom">
            <div className="Register-container">
                <img src={reglogo} alt="logo" className="reg-logo" ></img>
                <form action="/" className="form-ref" id="formReg" ref={form} onSubmit={handleSubmit}>
                    <div className="inp-name">

                        <input type="text" placeholder="Nombres" className="inp-nametxt" id="nameReg" name="nameReg"
                            value={formReg.nameReg}
                            onChange={handleChange}
                            onBlur={handleBlur} />
                        <label htmlFor="name" className="name-lab" >Nombres</label>
                        {formReg.nameRError && (
                            <div className="error-message">{formReg.nameRError}</div>
                        )}
                    </div>
                    <div className="inp-lname">
                        <input type="text" placeholder="Apellidos" className="inp-lnametxt" name="lnameReg"
                            value={formReg.lnameReg}
                            onChange={handleChange}
                            onBlur={handleBlur} />
                        <label htmlFor="apellidos" className="lname-lab" >Apellidos</label>
                        {formReg.lnameRError && (
                            <div className="error-message">{formReg.lnameRError}</div>
                        )}
                    </div>
                    <div className="inp-sch">
                        <label htmlFor="grade" className="sch-lab" >Seleccione su curso:</label>
                        <select className="sch-ch" id="chosegrade" name="chosegrade"
                         value={formReg.chosegrade}
                         onChange={handleChange}
                         onBlur={handleBlur} >
                            <option key="default-grade" value="">Seleccione</option>
                            {gradesReg.map((grade) => (
                                <option key={grade._id} value={grade.id_grado}>
                                    {grade.nombre_grado}
                                </option>
                            ))}
                        </select>
                        {formReg.gradeRError && (
                            <div className="error-message">{formReg.gradeRError}</div>
                        )}
                    </div>
                    <div className="inp-sch">
                        <label htmlFor="school" className="sch-lab" >Seleccione su colegio:</label>
                        <select className="sch-ch" id="choseSchool" name="choseSchool"
                        value={formReg.choseSchool}
                        onChange={handleChange}
                        onBlur={handleBlur} >
                            <option key="default-school" value="">Seleccione</option>
                            {schoolReg.map((school) => (
                                <option key={school._id} value={school.id_colegio}>
                                    {school.nombre_colegio}
                                </option>
                            ))}
                        </select>
                        {formReg.schoolRError && (
                            <div className="error-message">{formReg.schoolRError}</div>
                        )}
                    </div>
                    <div className="inp-emailreg">
                        <input type="email" placeholder="Correo Electrónico" className="inp-emailtxtreg" name="emailReg"
                            value={formReg.emailReg}
                            onChange={handleChange}
                            onBlur={handleBlur} />
                        <label htmlFor="email" className="labelreg" >Correo Electrónico</label>
                        {formReg.emailRError && (
                            <div className="error-message">{formReg.emailRError}</div>
                        )}
                    </div>
                    <div className="inp-passreg">
                        <input type="password" placeholder="Contraseña" className="inp-passtxtreg" name="passwordReg"
                            value={formReg.passwordReg}
                            onChange={handleChange}
                            onBlur={handleBlur} />
                        <label htmlFor="password" className="labelcxreg">Contraseña</label>
                        {formReg.passRError && (
                            <div className="error-message">{formReg.passRError}</div>
                        )}
                    </div>
                    <div className="inp-cpassreg">
                        <input type="password" placeholder="Confirmar Contraseña" className="inp-cpasstxtreg" name="cpasswordReg"
                            value={formReg.cpasswordReg}
                            onChange={handleChange}
                            onBlur={handleBlur} />
                        <label htmlFor="password" className="clabelcxreg">Confirmar contraseña</label>
                        {formReg.cpasswordRegError && (
                            <div className="error-message">{formReg.cpasswordRegError}</div>
                        )}

                    </div>
                    <div>
                        <input type="checkbox" name="checkedreg" 
                            onChange={handleChange}
                            onBlur={handleBlur}
                            className="checkregister" />
                        <label htmlFor="terminos" className="txtchregister">Acepto términos y condiciones</label>
                        {formReg.checkedRegError && (
                            <div className="error-message">{formReg.checkedRegError}</div>
                        )}
                    </div>
                    <button type="submit"
                        className="btnregister"
                        disabled={btndisabled()}
                        onClick={handleSubmit}
                    >

                        Registrarse
                    </button>
                    <div className="error-message">{error}</div>
                    <div className="success-message">{successR}</div>

                </form>
            </div>
        </div >
    );
}

export default Register;