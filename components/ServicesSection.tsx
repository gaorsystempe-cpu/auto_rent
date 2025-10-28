import React from 'react';

const services = [
    { text: 'Alquiler por 24 horas', detail: 'Incluye 200km por día.' },
    { text: 'Seguro Vehicular', detail: 'Cobertura contra todo riesgo para tu tranquilidad.' },
    { text: 'Sistema GPS', detail: 'Navega con facilidad a tu destino.' },
    { text: 'Delivery Gratis', detail: 'En alquileres a partir de 3 días.' },
    { text: 'Asistencia 24/7', detail: 'Soporte en emergencias a nivel nacional.' },
];

interface ServicesSectionProps {
    isOpen: boolean;
    onClose: () => void;
}

const ServicesSection: React.FC<ServicesSectionProps> = ({ isOpen, onClose }) => {
    if (!isOpen) {
        return null;
    }

    return (
        <div 
            className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-50 p-4 transition-opacity duration-300"
            onClick={onClose}
        >
            <div 
                className="relative max-w-2xl w-full bg-white rounded-2xl shadow-2xl overflow-hidden transform transition-all duration-300 scale-95 opacity-0 animate-fade-in-scale"
                onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inside the modal
            >
                <button 
                    onClick={onClose} 
                    className="absolute top-4 right-4 text-white text-opacity-70 hover:text-opacity-100 text-3xl leading-none z-20"
                >
                    &times;
                </button>
                
                {/* Header section with brand colors */}
                <div className="bg-primary text-white text-center py-6 px-6 sm:px-10 relative">
                    <h2 className="text-3xl md:text-4xl font-extrabold">¡Bienvenido a Fapi's Rent a Car!</h2>
                    <p className="mt-2 text-lg text-red-100">Tu aventura comienza aquí.</p>
                </div>

                {/* Body section */}
                <div className="py-8 px-6 sm:px-10">
                    <p className="text-center text-neutral-600 mb-8">Disfruta de estos beneficios exclusivos incluidos en cada alquiler para garantizarte un viaje seguro y sin preocupaciones:</p>
                    <div className="space-y-4">
                        {services.map((service, index) => (
                            <div key={index} className="flex items-start space-x-4">
                                <div className="flex-shrink-0 h-8 w-8 mt-1 flex items-center justify-center rounded-full border-2 border-primary text-primary font-bold text-sm">
                                    {index + 1}
                                </div>
                                <div>
                                    <h3 className="font-bold text-neutral-800 text-lg leading-tight">
                                        {service.text}
                                    </h3>
                                    <p className="text-neutral-500 text-sm">{service.detail}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="mt-10 text-center">
                        <button
                            onClick={onClose}
                            className="bg-primary text-white font-bold py-3 px-10 rounded-lg shadow-lg hover:bg-red-700 transition-transform transform hover:scale-105"
                        >
                            ¡Explorar Vehículos!
                        </button>
                    </div>
                </div>
            </div>
            {/* Simple animation keyframes */}
            <style>{`
                @keyframes fade-in-scale {
                    0% { transform: scale(0.95); opacity: 0; }
                    100% { transform: scale(1); opacity: 1; }
                }
                .animate-fade-in-scale {
                    animation: fade-in-scale 0.3s ease-out forwards;
                }
            `}</style>
        </div>
    );
};
export default ServicesSection;