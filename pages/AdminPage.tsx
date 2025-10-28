
import React, { useState, useEffect, useCallback } from 'react';
import { supabase } from '../services/supabaseClient';
import { Reserva, ReservationStatus } from '../types';
import QuoteModal from '../components/QuoteModal';
import ContractModal from '../components/ContractModal';

const AdminPage: React.FC = () => {
    const [reservations, setReservations] = useState<Reserva[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [filterStatus, setFilterStatus] = useState<ReservationStatus>('pendiente');
    
    // State for modals
    const [reservationForQuote, setReservationForQuote] = useState<Reserva | null>(null);
    const [reservationForContract, setReservationForContract] = useState<Reserva | null>(null);

    const fetchReservations = useCallback(async () => {
        setLoading(true);
        setError('');
        const { data, error } = await supabase
            .from('reservas')
            .select(`
                *,
                cliente:clientes(*),
                vehiculo:vehiculos(*)
            `)
            .order('created_at', { ascending: false });

        if (error) {
            setError('Error al cargar las reservas: ' + error.message);
            console.error(error);
        } else {
            setReservations(data as any[]);
        }
        setLoading(false);
    }, []);

    useEffect(() => {
        fetchReservations();
    }, [fetchReservations]);
    
    const handleQuoteSaved = () => {
        fetchReservations(); // Refresh data after saving a quote
    };

    const handleContractGenerated = () => {
        fetchReservations();
    };

    const handleViewContract = async (path: string) => {
        // This is a dummy implementation because storage is not available.
        // In a real scenario with Supabase Storage, this would generate a signed URL.
        alert(`Simulación: Abriendo el contrato desde la ruta:\n${path}\n\nEn un entorno real, esto abriría el PDF en una nueva pestaña.`);
        // const { data, error } = await supabase.storage
        //     .from('contratos')
        //     .createSignedUrl(path, 300); // URL valid for 5 minutes
        
        // if (error) {
        //     alert('Error al obtener el contrato: ' + error.message);
        // } else if (data) {
        //     window.open(data.signedUrl, '_blank');
        // }
    };

    const filteredReservations = reservations.filter(r => r.estado === filterStatus);

    const statusTabs: ReservationStatus[] = ['pendiente', 'cotizada', 'confirmada', 'en_curso', 'finalizada', 'cancelada'];

    const getStatusChipColor = (status: ReservationStatus) => {
        switch (status) {
            case 'pendiente': return 'bg-yellow-100 text-yellow-800';
            case 'cotizada': return 'bg-blue-100 text-blue-800';
            case 'confirmada': return 'bg-green-100 text-green-800';
            case 'en_curso': return 'bg-indigo-100 text-indigo-800';
            case 'finalizada': return 'bg-gray-100 text-gray-800';
            case 'cancelada': return 'bg-red-100 text-red-800';
            default: return 'bg-gray-200';
        }
    };
    
    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="text-3xl font-bold mb-6">Panel de Administración</h1>

            <div className="mb-6">
                <div className="border-b border-gray-200">
                    <nav className="-mb-px flex space-x-6 overflow-x-auto">
                        {statusTabs.map(status => (
                            <button
                                key={status}
                                onClick={() => setFilterStatus(status)}
                                className={`whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm ${
                                    filterStatus === status
                                        ? 'border-primary text-primary'
                                        : 'border-transparent text-neutral-500 hover:text-neutral-700 hover:border-gray-300'
                                }`}
                            >
                                {status.charAt(0).toUpperCase() + status.slice(1)}
                            </button>
                        ))}
                    </nav>
                </div>
            </div>

            {loading && <p>Cargando reservas...</p>}
            {error && <p className="text-red-600">{error}</p>}

            {!loading && !error && (
                <div className="bg-white shadow overflow-hidden sm:rounded-lg">
                    <ul className="divide-y divide-gray-200">
                        {filteredReservations.length > 0 ? filteredReservations.map(res => (
                            <li key={res.id} className="p-4 sm:p-6 hover:bg-gray-50">
                                <div className="flex items-center justify-between">
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium text-primary truncate">{res.vehiculo?.marca} {res.vehiculo?.modelo}</p>
                                        <p className="mt-1 text-sm text-gray-500">{res.cliente?.nombre} ({res.cliente?.telefono})</p>
                                        <p className="mt-1 text-sm text-gray-500">
                                            {new Date(res.fecha_inicio).toLocaleDateString()} - {new Date(res.fecha_fin).toLocaleDateString()}
                                        </p>
                                    </div>
                                    <div className="ml-4 flex-shrink-0 flex flex-col items-end space-y-2">
                                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusChipColor(res.estado)}`}>
                                            {res.estado}
                                        </span>
                                        {res.estado === 'pendiente' && (
                                             <button onClick={() => setReservationForQuote(res)} className="text-sm font-medium text-primary hover:text-red-700">
                                                Cotizar
                                            </button>
                                        )}
                                        {res.estado === 'confirmada' && (
                                            <>
                                                {res.contrato_path ? (
                                                    <button onClick={() => handleViewContract(res.contrato_path!)} className="text-sm font-medium text-green-600 hover:text-green-800">
                                                        Ver Contrato
                                                    </button>
                                                ) : (
                                                    <button onClick={() => setReservationForContract(res)} className="text-sm font-medium text-primary hover:text-red-700">
                                                        Generar Contrato
                                                    </button>
                                                )}
                                            </>
                                        )}
                                         {(res.estado === 'en_curso' || res.estado === 'finalizada') && res.contrato_path && (
                                            <button onClick={() => handleViewContract(res.contrato_path!)} className="text-sm font-medium text-green-600 hover:text-green-800">
                                                Ver Contrato
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </li>
                        )) : (
                            <li className="p-6 text-center text-gray-500">
                                No hay reservas con el estado "{filterStatus}".
                            </li>
                        )}
                    </ul>
                </div>
            )}
            
            {reservationForQuote && (
                <QuoteModal 
                    reservation={reservationForQuote}
                    onClose={() => setReservationForQuote(null)}
                    onSave={handleQuoteSaved}
                />
            )}

            {reservationForContract && (
                <ContractModal 
                    reservation={reservationForContract}
                    onClose={() => setReservationForContract(null)}
                    onContractGenerated={handleContractGenerated}
                />
            )}
        </div>
    );
};

export default AdminPage;