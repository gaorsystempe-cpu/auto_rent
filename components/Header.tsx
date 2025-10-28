import React, { useContext } from 'react';
import { AuthContext, View } from '../App';

interface HeaderProps {
    setView: (view: View) => void;
}

const Header: React.FC<HeaderProps> = ({ setView }) => {
    const auth = useContext(AuthContext);

    return (
        <header className="bg-white shadow-md sticky top-0 z-40">
            <div className="container mx-auto px-4">
                <div className="flex justify-between items-center py-3">
                    <div 
                        className="flex items-center space-x-2 cursor-pointer"
                        onClick={() => setView({ name: 'home' })}
                    >
                        <span className="text-2xl font-bold text-neutral-800">Fapi's Rent a Car</span>
                    </div>
                    <nav className="hidden md:flex items-center space-x-6">
                        <button onClick={() => setView({ name: 'home' })} className="text-neutral-600 hover:text-primary font-medium">Inicio</button>
                        {auth?.user && <button onClick={() => setView({ name: 'profile' })} className="text-neutral-600 hover:text-primary font-medium">Mis Reservas</button>}
                        {auth?.user?.role === 'admin' && <button onClick={() => setView({ name: 'admin' })} className="text-neutral-600 hover:text-primary font-medium">Admin</button>}
                    </nav>
                    <div className="flex items-center space-x-4">
                        {auth?.user ? (
                            <>
                                <span className="text-neutral-700 hidden sm:block">Hola, {auth.user.nombre.split(' ')[0]}</span>
                                <button onClick={auth.logout} className="bg-neutral-200 text-neutral-800 px-4 py-2 rounded-md hover:bg-neutral-300 font-semibold">Salir</button>
                            </>
                        ) : (
                            <button onClick={() => setView({ name: 'auth' })} className="bg-primary text-white px-4 py-2 rounded-md hover:bg-red-700 font-semibold">Iniciar Sesión</button>
                        )}
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Header;