import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import '../styles/header.scss';
import '../styles/menubutton.scss';
import logo from '../assets/logos/logoSinFondo.png';
import MenuButton from './MenuButton';

const Header = () => {
    const [isActive, setIsActive] = useState(false);
    const handleLogout = () => {
        localStorage.clear()
        window.location.reload()
    }
    const [isOpen, setIsOpen] = useState(false);
    const hasRunaSubject = localStorage.getItem('hasRunaSubject') === 'true';

    return (
        <nav>
            <div className="navbar-left">
                <ul className='list'>

                    <li>
                        <Link className='x-short' to='/'>
                            <img src={logo} alt="logo" className="logo" />
                        </Link>
                    </li>
                    <li>
                        <Link className='med' to="/mySubjects">Mis Materias</Link>
                    </li>
                    <li>
                        <Link className='short' to="/doubts">Dudas</Link>
                    </li>
                    {/* <li>
                        <Link className='e-large' to="/downloads">Actividades Descargadas</Link>
                    </li> */}
                    <li>
                        <Link className='large' to="/rea">Contenido Rea</Link>
                    </li>
                    <li>
                        <Link className='med' to="/activitys">Mi progreso</Link>
                    </li>
                    {hasRunaSubject &&
                        <li>
                            <Link className='med' to="/translator">Traductor</Link>
                        </li>
                    }
                    <li className="dplast">
                        <div className="dropdown">
                            <button onClick={() => setIsActive(!isActive)} className='dropbtn'>Perfil
                            </button>
                            {isActive &&
                                <div className="dropdown-content">
                                    <Link className="dropdown-content-a" to="/myAcount">Modificar Perfil</Link>
                                    <p className="dropdown-content-p" onClick={handleLogout}> Cerrar Sesión</p>
                                </div>}
                        </div>
                    </li>

                </ul>
                <ul className='list-mobile'>
                    <li>
                        <div className='burguer' onClick={() => setIsOpen(!isOpen)}>
                            <MenuButton isOpen={isOpen} />
                        </div>
                    </li>
                    {isOpen === true && <ul className='list-mobile-menu' >
                        <li>
                            <Link className='x-short' to='/'>
                                <img src={logo} alt="logo" className="logo" />
                            </Link>
                        </li>
                        <li>
                            <Link className='med' to="/mySubjects">Mis Materias</Link>
                        </li>
                        <li>
                            <Link className='short' to="/doubts">Dudas</Link>
                        </li>
                        {/* <li>
                            <Link className='e-large' to="/downloads">Actividades Descargadas</Link>
                        </li> */}
                        <li>
                            <Link className='large' to="/rea">Contenido Rea</Link>
                        </li>
                        <li>
                            <Link className='med' to="/activitys">Mi progreso</Link>
                        </li>
                        {hasRunaSubject &&
                            <li>
                                <Link className='med' to="/translator">Traductor</Link>
                            </li>
                        }
                        <li>
                            <Link className='e-large' to="/myAcount">Modificar Perfil</Link>
                        </li>
                        <li>
                            <p className='e-large' onClick={handleLogout}> Cerrar Sesión</p>
                        </li>
                        
                    </ul>}
                </ul>
            </div>
        </nav >
    );
}

export default Header;
