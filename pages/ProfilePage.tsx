
import React, { useState, useEffect, useContext, useCallback } from 'react';
import { supabase } from '../services/supabaseClient';
import { Reserva, ReservationStatus } from '../types';
import { AuthContext } from '../App';

const ProfilePage: React.FC = () => {
    const auth = useContext(AuthContext);
    const [reservations, setReservations] = useState<Reserva[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const fetchReservations = useCallback(async () => {
        if (!auth?.user) return;

        setLoading(true);
        setError('');
        const { data, error } = await supabase
            .from('reservas')
            .select(`
                *,
                vehiculo:vehiculos(*)
            `)
            .eq('cliente_id', auth.user.id)
            .order('created_at', { ascending: false });

        if (error) {
            setError('Error al cargar tus reservas: ' + error.message);
        } else {
            setReservations(data as any[]);
        }
        setLoading(false);
    }, [auth?.user]);

    useEffect(() => {
        fetchReservations();
    }, [fetchReservations]);

    const handleUpdateStatus = async (id: string, status: ReservationStatus) => {
        const { error } = await supabase
            .from('reservas')
            .update({ estado: status })
            .eq('id', id);

        if (error) {
            alert('Error al actualizar la reserva: ' + error.message);
        } else {
            fetchReservations(); // Refresh the list
        }
    };

    const handleDownloadContract = async (path: string | null | undefined) => {
        if (!path) {
            alert('El contrato aún no está disponible.');
            return;
        }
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

    if (!auth?.user) {
        return <div className="text-center py-10">Por favor, inicia sesión para ver tus reservas.</div>;
    }

    if (loading) {
        return <div className="text-center py-10">Cargando tus reservas...</div>;
    }

    if (error) {
        return <div className="text-center py-10 text-red-600 font-semibold">{error}</div>;
    }

    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="text-3xl font-bold mb-6">Mis Reservas</h1>
            {reservations.length > 0 ? (
                <div className="space-y-6">
                    {reservations.map(res => (
                        <div key={res.id} className="bg-white rounded-lg shadow-md p-6">
                            <div className="flex flex-col sm:flex-row justify-between sm:items-center">
                                <div>
                                    <h2 className="text-xl font-bold">{res.vehiculo?.marca} {res.vehiculo?.modelo}</h2>
                                    <p className="text-neutral-600">
                                        {new Date(res.fecha_inicio).toLocaleDateString()} - {new Date(res.fecha_fin).toLocaleDateString()}
                                    </p>
                                    <span className={`mt-2 inline-block px-3 py-1 text-sm font-semibold rounded-full ${getStatusChipColor(res.estado)}`}>
                                        {res.estado.replace('_', ' ')}
                                    </span>
                                </div>
                                <div className="mt-4 sm:mt-0 sm:text-right">
                                    <p className="text-2xl font-bold">S/{res.total.toFixed(2)}</p>
                                </div>
                            </div>
                            {res.estado === 'cotizada' && (
                                <div className="mt-4 border-t pt-4">
                                    <h3 className="font-semibold">Detalles de la Cotización:</h3>
                                    <ul className="list-disc list-inside text-neutral-600 mt-2">
                                        <li>Garantía: S/{res.garantia?.toFixed(2)}</li>
                                        <li>Kilometraje Incluido: {res.kilometraje_incluido} km</li>
                                        <li>Entrega: {res.detalles_entrega}</li>
                                    </ul>
                                    <div className="flex space-x-4 mt-4">
                                        <button onClick={() => handleUpdateStatus(res.id, 'confirmada')} className="bg-primary text-white px-4 py-2 rounded-md hover:bg-red-700 font-semibold">Confirmar Reserva</button>
                                        <button onClick={() => handleUpdateStatus(res.id, 'cancelada')} className="bg-neutral-200 text-neutral-800 px-4 py-2 rounded-md hover:bg-neutral-300 font-semibold">Cancelar</button>
                                    </div>
                                </div>
                            )}
                            {(res.estado === 'confirmada' || res.estado === 'en_curso' || res.estado === 'finalizada') && (
                                <div className="mt-4 border-t pt-4">
                                    <button 
                                        onClick={() => handleDownloadContract(res.contrato_path)} 
                                        disabled={!res.contrato_path}
                                        className="text-primary font-semibold hover:underline disabled:text-neutral-400 disabled:cursor-not-allowed disabled:no-underline"
                                    >
                                        {res.contrato_path ? 'Descargar Contrato' : 'Contrato no disponible'}
                                    </button>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            ) : (
                <p>Aún no tienes ninguna reserva.</p>
            )}
        </div>
    );
};

export default ProfilePage;