
import React from 'react';

interface SplashScreenProps {
    isOpen: boolean;
    onClose: () => void;
}

const SplashScreen: React.FC<SplashScreenProps> = ({ isOpen, onClose }) => {
    return (
        <div
            className={`fixed inset-0 z-50 flex items-center justify-center cursor-pointer transition-opacity duration-700 ease-in-out bg-cover bg-center ${
                isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
            style={{ backgroundImage: "url('https://images.unsplash.com/photo-1552519507-da3b142c6e3d?q=80&w=2070&auto=format&fit=crop')" }}
            onClick={onClose}
            aria-hidden={!isOpen}
            role="dialog"
        >
            <div className="absolute inset-0 bg-black bg-opacity-60"></div>
            <div className="relative z-10 text-center text-white p-4">
                <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight">
                    Bienvenido a Fapi's Rent a Car
                </h1>
                <p className="mt-6 text-lg md:text-xl text-neutral-200 animate-pulse">
                    Haz clic en cualquier lugar para continuar
                </p>
            </div>
        </div>
    );
};

export default SplashScreen;
