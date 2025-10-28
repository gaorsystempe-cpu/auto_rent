
import React from 'react';
import { Vehiculo } from '../types';

interface VehicleCardProps {
    vehicle: Vehiculo;
    onViewDetails: (vehicle: Vehiculo) => void;
    onBook: (vehicle: Vehiculo) => void;
    onCompare: (vehicle: Vehiculo) => void;
}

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

const VehicleCard: React.FC<VehicleCardProps> = ({ vehicle, onViewDetails, onBook, onCompare }) => {
    return (
        <div 
            className="bg-white rounded-lg shadow-lg overflow-hidden transform hover:-translate-y-1 transition-all duration-300 flex flex-col cursor-pointer"
            onClick={() => onViewDetails(vehicle)}
        >
            <div className="relative">
                <img src={vehicle.imagen_path} alt={`${vehicle.marca} ${vehicle.modelo}`} className="w-full h-56 object-cover"/>
                 <div className="absolute top-2 right-2 bg-black bg-opacity-50 text-white text-xs font-bold px-2 py-1 rounded-full">Ver Detalles</div>
            </div>
            <div className="p-6 flex flex-col flex-grow">
                <div className="flex-grow">
                    <h3 className="text-xl font-bold text-neutral-800">{vehicle.marca} {vehicle.modelo} {vehicle.ano}</h3>
                    {vehicle.descripcion && <p className="text-neutral-600 mt-1 text-sm truncate">{vehicle.descripcion}</p>}
                    <div className="flex items-center space-x-4 mt-4 text-neutral-600 text-sm">
                        <div className="flex items-center space-x-1.5">
                            <UsersIcon className="w-5 h-5 text-primary" />
                            <span>{vehicle.pasajeros || 5} Asientos</span>
                        </div>
                        <div className="flex items-center space-x-1.5">
                            <CarIcon className="w-5 h-5 text-primary" />
                            <span className="capitalize">{vehicle.transmision}</span>
                        </div>
                    </div>
                </div>
                <div className="mt-6" onClick={(e) => e.stopPropagation()}>
                     <div className="flex justify-between items-center mb-4">
                        {vehicle.precio_por_dia ? (
                            <div>
                                <span className="text-2xl font-bold text-primary">S/{vehicle.precio_por_dia.toFixed(2)}</span>
                                <span className="text-neutral-500">/día</span>
                            </div>
                        ) : (
                            <span className="text-lg font-bold text-primary">Consultar</span>
                        )}
                    </div>
                    <div className="flex items-center space-x-2">
                        <button 
                            onClick={() => onBook(vehicle)}
                            disabled={vehicle.estado !== 'disponible'}
                            className={`w-full px-4 py-2 rounded-md font-semibold text-white transition-colors ${
                                vehicle.estado === 'disponible' 
                                ? 'bg-primary hover:bg-red-700' 
                                : 'bg-neutral-400 cursor-not-allowed'
                            }`}
                        >
                            {vehicle.estado === 'disponible' ? 'Reservar' : 'No Disponible'}
                        </button>
                        <button
                            onClick={() => onCompare(vehicle)}
                            title="Comparar con un vehículo similar"
                            className="p-2 rounded-md font-semibold text-neutral-600 bg-neutral-100 hover:bg-neutral-200 transition-colors"
                         >
                             <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                            </svg>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default VehicleCard;