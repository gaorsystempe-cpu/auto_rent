import React, { useState } from 'react';
import { Vehiculo } from '../types';

interface VehicleDetailModalProps {
    vehicle: Vehiculo;
    onClose: () => void;
    onBookNow: (vehicle: Vehiculo) => void;
}

const XMarkIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
  </svg>
);
const ChevronLeftIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
  </svg>
);
const ChevronRightIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
  </svg>
);
const CarIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" {...props}>
    <path fillRule="evenodd" d="M11.233 3.345c.448-.225.965-.225 1.413 0l4.43 2.215c.448.225.724.706.724 1.22v6.44c0 .514-.276.995-.724 1.22l-4.43 2.215a1.875 1.875 0 01-1.413 0l-4.43-2.215A1.875 1.875 0 016 13.22V6.78c0-.514.276-.995.724-1.22l4.509-2.215zM8.147 6.963a.75.75 0 01.802-.01l4.5 2.25a.75.75 0 010 1.342l-4.5 2.25a.75.75 0 01-.802-1.332L11.99 9.5 8.147 7.647a.75.75 0 010-1.332.75.75 0 01-.01-.01z" clipRule="evenodd" />
  </svg>
);
const UsersIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" {...props}>
    <path d="M10 8a3 3 0 100-6 3 3 0 000 6zM3.465 14.493a1.23 1.23 0 00.41 1.412A9.957 9.957 0 0010 18c2.31 0 4.438-.784 6.131-2.095a1.23 1.23 0 00.41-1.412A9.994 9.994 0 0010 12c-2.31 0-4.438.784-6.131 2.095z" />
  </svg>
);

const VehicleDetailModal: React.FC<VehicleDetailModalProps> = ({ vehicle, onClose, onBookNow }) => {
    const images = vehicle.galleryImages || [vehicle.imagen_path];
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false);

    const prevImage = () => setCurrentIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
    const nextImage = () => setCurrentIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
    
    const description = vehicle.descripcion || 'Este vehículo no tiene una descripción detallada.';
    const isLongDescription = description.length > 150;


    return (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50 p-4 animate-fade-in">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-5xl max-h-[90vh] flex flex-col md:flex-row overflow-hidden">
                
                {/* Image Gallery */}
                <div className="w-full md:w-[60%] bg-neutral-900 flex flex-col relative">
                     <button onClick={onClose} className="absolute top-3 right-3 text-white bg-black bg-opacity-40 rounded-full p-2 z-30 hover:bg-opacity-60 transition-colors">
                        <XMarkIcon className="w-6 h-6" />
                    </button>
                    <div className="flex-grow flex items-center justify-center relative overflow-hidden h-72 md:h-auto">
                        <img src={images[currentIndex]} alt={`${vehicle.marca} ${vehicle.modelo} - Vista ${currentIndex + 1}`} className="w-full h-full object-contain transition-transform duration-300 ease-in-out"/>
                        {images.length > 1 && (
                            <>
                                <button onClick={prevImage} className="absolute left-3 top-1/2 -translate-y-1/2 bg-black bg-opacity-40 text-white p-2 rounded-full hover:bg-opacity-60 transition-colors">
                                    <ChevronLeftIcon className="h-6 w-6"/>
                                </button>
                                <button onClick={nextImage} className="absolute right-3 top-1/2 -translate-y-1/2 bg-black bg-opacity-40 text-white p-2 rounded-full hover:bg-opacity-60 transition-colors">
                                    <ChevronRightIcon className="h-6 w-6"/>
                                </button>
                            </>
                        )}
                    </div>
                    {images.length > 1 && (
                        <div className="bg-black bg-opacity-50 p-2">
                            <div className="flex justify-center space-x-2">
                                {images.map((img, index) => (
                                    <button key={index} onClick={() => setCurrentIndex(index)} className={`w-16 h-12 border-2 rounded-md overflow-hidden transition-all duration-200 ${currentIndex === index ? 'border-primary scale-105' : 'border-transparent hover:border-neutral-400'}`}>
                                        <img src={img} alt={`Miniatura ${index + 1}`} className="w-full h-full object-cover" />
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Vehicle Details */}
                <div className="w-full md:w-[40%] p-6 flex flex-col overflow-y-auto">
                    <div className="flex-grow">
                        <span className="text-sm font-semibold text-primary bg-red-100 px-2 py-1 rounded">{vehicle.categoria}</span>
                        <h2 className="text-3xl font-bold text-neutral-800 mt-2">{vehicle.marca} {vehicle.modelo}</h2>
                        <p className="text-lg text-neutral-500">{vehicle.ano}</p>
                        
                        <div className="my-6">
                            {vehicle.precio_por_dia ? (
                                <div>
                                    <span className="text-4xl font-bold text-primary">S/{vehicle.precio_por_dia.toFixed(2)}</span>
                                    <span className="text-neutral-500 font-medium">/día</span>
                                </div>
                            ) : (
                                <span className="text-xl font-bold text-primary">Precio a Consultar</span>
                            )}
                        </div>

                        <div className="border-t border-b border-neutral-200 py-4 my-6">
                             <div className="flex items-center space-x-6 text-neutral-700">
                                <div className="flex items-center space-x-2">
                                    <UsersIcon className="w-6 h-6 text-neutral-500" />
                                    <div>
                                        <p className="text-sm text-neutral-500">Pasajeros</p>
                                        <p className="font-bold">{vehicle.pasajeros || 5}</p>
                                    </div>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <CarIcon className="w-6 h-6 text-neutral-500" />
                                    <div>
                                        <p className="text-sm text-neutral-500">Transmisión</p>
                                        <p className="font-bold capitalize">{vehicle.transmision}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <h3 className="font-bold text-neutral-800 mb-2">Descripción</h3>
                        <p className="text-neutral-600 text-sm leading-relaxed">
                            {isLongDescription && !isDescriptionExpanded 
                                ? `${description.substring(0, 150)}...` 
                                : description}
                        </p>
                        {isLongDescription && (
                            <button 
                                onClick={() => setIsDescriptionExpanded(!isDescriptionExpanded)}
                                className="text-sm font-semibold text-primary hover:underline mt-2 focus:outline-none"
                            >
                                {isDescriptionExpanded ? 'Leer menos' : 'Leer más'}
                            </button>
                        )}
                    </div>

                    <div className="mt-6 pt-6 border-t border-neutral-200">
                         <button 
                            onClick={() => onBookNow(vehicle)}
                            disabled={vehicle.estado !== 'disponible'}
                            className={`w-full px-6 py-3 rounded-lg font-semibold text-white transition-colors text-lg ${
                                vehicle.estado === 'disponible' 
                                ? 'bg-primary hover:bg-red-700' 
                                : 'bg-neutral-400 cursor-not-allowed'
                            }`}
                        >
                            {vehicle.estado === 'disponible' ? 'Reservar Ahora' : 'No Disponible'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default VehicleDetailModal;