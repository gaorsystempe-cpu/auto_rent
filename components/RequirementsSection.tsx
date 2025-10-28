import React from 'react';

const UserIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    </svg>
);
const LicenseIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 012-2h4a2 2 0 012 2v1m-4 0h4" />
    </svg>
);
const IdentificationIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l-4 4-4-4 4-4" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18" />
    </svg>
);
const CreditCardIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
    </svg>
);

const requirements = [
    { icon: <UserIcon />, title: 'Edad Mínima', description: 'Ser mayor de 21 años.' },
    { icon: <LicenseIcon />, title: 'Licencia de Conducir', description: 'Vigente, con 2 años de antigüedad mínima.' },
    { icon: <IdentificationIcon />, title: 'Documento de Identidad', description: 'D.N.I. o Pasaporte vigente.' },
    { icon: <CreditCardIcon />, title: 'Tarjeta de Crédito', description: 'A nombre del titular de la reserva.' },
];

const RequirementsSection: React.FC = () => {
    return (
        <section className="bg-neutral-100 py-12 my-12 rounded-lg">
            <div className="container mx-auto px-4 text-center">
                <h2 className="text-3xl md:text-4xl font-bold text-neutral-800 mb-10">Requisitos Para Alquiler de Vehículos</h2>
                <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-px bg-neutral-200 border border-neutral-200 rounded-lg overflow-hidden">
                    {requirements.map((req) => (
                        <div key={req.title} className="bg-white p-6 flex items-center text-left space-x-4">
                            <div className="flex-shrink-0 text-primary bg-red-100 p-3 rounded-full">{req.icon}</div>
                            <div>
                                <h3 className="text-lg font-bold text-neutral-800">{req.title}</h3>
                                <p className="text-neutral-600 mt-1">{req.description}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};
export default RequirementsSection;