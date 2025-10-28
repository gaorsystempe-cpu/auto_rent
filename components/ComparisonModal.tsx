import React from 'react';
import { Vehiculo } from '../types';

interface ComparisonModalProps {
    vehicleA: Vehiculo;
    allVehicles: Vehiculo[];
    onClose: () => void;
    onBook: (vehicle: Vehiculo) => void;
}

const ComparisonModal: React.FC<ComparisonModalProps> = ({ vehicleA, allVehicles, onClose, onBook }) => {
    // Find a similar, available vehicle in the same category
    const vehicleB = allVehicles.find(v =>
        v.id !== vehicleA.id &&
        v.categoria === vehicleA.categoria &&
        v.estado === 'disponible'
    );

    const ComparisonRow: React.FC<{ label: string; valueA: React.ReactNode; valueB: React.ReactNode }> = ({ label, valueA, valueB }) => (
        <tr className="border-b border-neutral-200">
            <td className="py-3 px-2 font-semibold text-neutral-600 text-right">{valueA}</td>
            <td className="py-3 px-2 text-sm text-neutral-500 text-center font-medium border-l border-r border-neutral-200">{label}</td>
            <td className="py-3 px-2 font-semibold text-neutral-600 text-left">{valueB}</td>
        </tr>
    );

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-4xl m-4 max-h-[90vh] overflow-y-auto">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold">Comparar Vehículos</h2>
                    <button onClick={onClose} className="text-neutral-500 hover:text-neutral-800 text-3xl leading-none">&times;</button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Vehicle A */}
                    <div className="flex flex-col">
                        <img src={vehicleA.imagen_path} alt={`${vehicleA.marca} ${vehicleA.modelo}`} className="w-full h-48 object-cover rounded-lg mb-4"/>
                        <h3 className="text-xl font-bold text-center">{vehicleA.marca} {vehicleA.modelo}</h3>
                    </div>
                    {/* Vehicle B */}
                    <div className="flex flex-col">
                        {vehicleB ? (
                            <>
                                <img src={vehicleB.imagen_path} alt={`${vehicleB.marca} ${vehicleB.modelo}`} className="w-full h-48 object-cover rounded-lg mb-4"/>
                                <h3 className="text-xl font-bold text-center">{vehicleB.marca} {vehicleB.modelo}</h3>
                            </>
                        ) : (
                            <div className="w-full h-48 bg-neutral-100 rounded-lg flex items-center justify-center mb-4">
                                <p className="text-neutral-500 text-center">No hay otro vehículo similar para comparar.</p>
                            </div>
                        )}
                    </div>
                </div>

                <div className="mt-6">
                    <table className="w-full border-collapse text-center">
                        <thead>
                            <tr className="bg-neutral-50">
                                <th className="py-2 px-2 text-lg font-bold w-2/5">{vehicleA.marca}</th>
                                <th className="py-2 px-2 w-1/5"></th>
                                <th className="py-2 px-2 text-lg font-bold w-2/5">{vehicleB?.marca || ''}</th>
                            </tr>
                        </thead>
                        <tbody>
                           <ComparisonRow 
                                label="Precio / día"
                                valueA={<span className="text-primary">S/{vehicleA.precio_por_dia?.toFixed(2)}</span>}
                                valueB={vehicleB ? <span className="text-primary">S/{vehicleB.precio_por_dia?.toFixed(2)}</span> : '-'}
                            />
                            <ComparisonRow 
                                label="Pasajeros"
                                valueA={<span>{vehicleA.pasajeros}</span>}
                                valueB={vehicleB ? <span>{vehicleB.pasajeros}</span> : '-'}
                            />
                            <ComparisonRow 
                                label="Transmisión"
                                valueA={<span className="capitalize">{vehicleA.transmision}</span>}
                                valueB={vehicleB ? <span className="capitalize">{vehicleB.transmision}</span> : '-'}
                            />
                            <ComparisonRow 
                                label="Año"
                                valueA={<span>{vehicleA.ano}</span>}
                                valueB={vehicleB ? <span>{vehicleB.ano}</span> : '-'}
                            />
                        </tbody>
                    </table>
                </div>

                <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                     <button
                        onClick={() => onBook(vehicleA)}
                        className="w-full bg-primary text-white py-3 px-4 rounded-md hover:bg-red-700 font-semibold transition-colors"
                    >
                        Reservar {vehicleA.modelo}
                    </button>
                    {vehicleB ? (
                        <button
                            onClick={() => onBook(vehicleB)}
                            className="w-full bg-secondary text-white py-3 px-4 rounded-md hover:bg-emerald-600 font-semibold transition-colors"
                        >
                             Reservar {vehicleB.modelo}
                        </button>
                    ) : (
                         <button
                            disabled
                            className="w-full bg-neutral-300 text-neutral-500 py-3 px-4 rounded-md font-semibold cursor-not-allowed"
                        >
                            Reservar
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ComparisonModal;