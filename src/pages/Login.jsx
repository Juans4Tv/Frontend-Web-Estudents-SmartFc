import React, { useRef, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import '../styles/login.scss';
import '../styles/global.scss';
import logo from '../assets/logos/Logo-in.png';
import donwload from '../assets/logos/call.png';
import { getBaseUrl } from '../config';

const Login = () => {
    const form = useRef(null);
    const navigate = useNavigate();
    const [error, setError] = useState(" ");
    const [serviceStatus, setServiceStatus] = useState('checking');
    const [serviceMessage, setServiceMessage] = useState('');

    const [formLogin, setFormLogin] = useState({
        usename: '',
        password: ''
    });

    useEffect(() => {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 5000);
        fetch(`${getBaseUrl()}/prueba`, { signal: controller.signal })
            .then((response) => {
                if (response.ok) {
                    setServiceStatus('ok');
                    setServiceMessage('El servicio Smart-FC está funcionando');
                } else {
                    setServiceStatus('error');
                    setServiceMessage('El servicio no está disponible, intenta más tarde');
                }
            })
            .catch(() => {
                setServiceStatus('error');
                setServiceMessage('El servicio no está disponible, intenta más tarde');
            })
            .finally(() => clearTimeout(timeout));
    }, []);

    const handleChange = (event) => {
        const { name, value } = event.target;
        setFormLogin((prevState) => ({
            ...prevState,
            [name]: value
        }));
    };

    const handleBlur = () => {
        const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
        if (formLogin.usename === '') {
            setFormLogin((prevState) => ({
                ...prevState,
                emailError: 'El correo electrónico es obligatorio'
            }));
        }
        else if (!emailRegex.test(formLogin.usename)) {
            setFormLogin((prevState) => ({
                ...prevState,
                emailError: 'Por favor ingrese una dirección de correo electrónico válida.'
            }));
        }
        else {
            setFormLogin((prevState => ({
                ...prevState,
                emailError: ''
            })));
        }
        if (formLogin.password === '') {
            setFormLogin((prevState) => ({
                ...prevState,
                passError: 'La contraseña es obligatoria'
            }));
        }
        else {
            setFormLogin((prevState => ({
                ...prevState,
                passError: ''
            })));
        }
    };

    const handleSubmit = (event) => {
        event.preventDefault();
        const formData = new FormData(form.current);
        const data = {
            usename: formData.get('usename'),
            password: formData.get('password')
        };
        console.log(`[Login] Intentando login con usuario: ${data.usename}`);
        fetch(`${require('../config').getBaseUrl()}/loginEstudiante`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                correo_electronico: data.usename,
                contrasena: data.password
            })
        }).then(async (response) => {
            if (!response.ok) {
                const text = await response.text();
                console.error(`[Login] Error ${response.status}:`, text);
                throw new Error(text);
            }
            return response.json();
        }).then(function (data) {
            localStorage.setItem("login", JSON.stringify(data));
            console.log('[Login] Login exitoso, recargando página...');
            window.location.reload();
        }).catch(function (error) {
            setError(error.message || 'No se pudo conectar al servidor');
            console.error('[Login] Fallo en login:', error.message);
        });
    };
    const btnlogindisabled = () => {
        if (formLogin.emailError || formLogin.passError) return (true);
        else if (formLogin.usename === "" || formLogin.password === "") return (true);
        else return (false);
    }
    return (
        <div className="Bottom">
            <div className="Login-container">
                <img src={logo} alt="logo" className="logo-login" ></img>

                <form ref={form} id="formLogin" name="formLogin" className="form-login" onSubmit={handleSubmit} >
                    <div className="inp-email">
                        <input type="email" id="usename" name="usename" value={formLogin.usename} onChange={handleChange}
                            onBlur={handleBlur}
                            placeholder="Correo Electrónico" className="inp-emailtxt" />
                        <label htmlFor="email" className="labele" >Correo Electrónico</label>
                        {formLogin.emailError && (
                            <div className="error-message">{formLogin.emailError}</div>
                        )}
                    </div>
                    <div className="inp-passw">
                        <input type="password" id="password" name="password" value={formLogin.password} onChange={handleChange}
                            onBlur={handleBlur}
                            placeholder="Contraseña" className="inp-passtxt" />
                        <label htmlFor="password" className="labelcx">Contraseña</label>
                        {formLogin.passError && (
                            <div className="error-message">{formLogin.passError}</div>
                        )}
                    </div>
                    <button type="submit"
                        className="btnlogin"
                        disabled={btnlogindisabled()}
                        onClick={handleSubmit}
                    >
                        Iniciar sesión
                    </button>

                </form>
                <button onClick={() => navigate("/guest")}
                    className="btnlogin"
                >
                    Iniciar como Invitado
                </button>
                <div className="error-message">{error}</div>
                <div className="service-status">
                    {serviceStatus === 'checking' && (
                        <div className="ip-status testing">● Verificando el servicio...</div>
                    )}
                    {serviceStatus === 'ok' && (
                        <div className="ip-status ok">✓ {serviceMessage}</div>
                    )}
                    {serviceStatus === 'error' && (
                        <div className="ip-status error">✗ {serviceMessage}</div>
                    )}
                </div>
                <div className="txtcuenta">
                    ¿No tienes cuenta? <a name="linkRegister" className="txtreg" href="/register">Regístrate</a>
                </div>
                <div className="endlogin">
                    <img src={donwload} className="imapp" alt="App Movil" />
                    <label className="imapptx" >Descarga la app Móvil</label>
                </div>
            </div>
        </div >
    );
}

export default Login;