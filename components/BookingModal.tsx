import React, { useState, useContext } from 'react';
import { Vehiculo, Reserva } from '../types';
import { AuthContext, View } from '../App';
import { supabase } from '../services/supabaseClient';

interface BookingModalProps {
    vehicle: Vehiculo;
    onClose: () => void;
    onBookingSuccess: (reservation: Reserva) => void;
    setView: (view: View) => void;
    onAuthRequired: (startDate: string, endDate: string) => void;
    initialStartDate?: string;
    initialEndDate?: string;
}

const BookingModal: React.FC<BookingModalProps> = ({ 
    vehicle, 
    onClose, 
    onBookingSuccess, 
    setView, 
    onAuthRequired, 
    initialStartDate, 
    initialEndDate 
}) => {
    const auth = useContext(AuthContext);
    const today = new Date().toISOString().split('T')[0];
    const [startDate, setStartDate] = useState<string>(initialStartDate || today);
    const [endDate, setEndDate] = useState<string>(initialEndDate || '');
    const [error, setError] = useState<string>('');
    const [isLoading, setIsLoading] = useState<boolean>(false);

    const calculateDays = () => {
        if (!startDate || !endDate) return 0;
        const start = new Date(startDate);
        const end = new Date(endDate);
        if (end <= start) return 0;
        const diffTime = Math.abs(end.getTime() - start.getTime());
        const days = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return days > 0 ? days : 1; // Minimum 1 day rental
    };

    const days = calculateDays();
    const total = vehicle.precio_por_dia ? days * vehicle.precio_por_dia : 0;

    const handleBooking = async () => {
        if (!vehicle.precio_por_dia) {
            setError('Este vehículo no tiene un precio definido y no se puede reservar en este momento.');
            return;
        }
        if (days <= 0) {
            setError('La fecha de fin debe ser posterior a la fecha de inicio.');
            return;
        }
        
        if (!auth?.user) {
            onAuthRequired(startDate, endDate);
            return;
        }

        setIsLoading(true);
        setError('');

        try {
            const { data: reservationData, error: reservationError } = await supabase
                .from('reservas')
                .insert({
                    cliente_id: auth.user.id,
                    vehiculo_id: vehicle.id,
                    fecha_inicio: new Date(startDate).toISOString(),
                    fecha_fin: new Date(endDate).toISOString(),
                    total: total,
                    estado: 'pendiente',
                    pago_confirmado: false,
                })
                .select()
                .single();

            if (reservationError) throw reservationError;
            
            onBookingSuccess({ ...reservationData, vehiculo: vehicle });
            onClose();

        } catch (error: any) {
            console.error('Booking request failed:', error);
            setError(`Error al enviar la solicitud de reserva: ${error.message}`);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
            <div className="bg-white rounded-lg shadow-xl p-8 w-full max-w-md m-4">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold">Reservar: {vehicle.marca} {vehicle.modelo}</h2>
                    <button onClick={onClose} className="text-neutral-500 hover:text-neutral-800 text-3xl leading-none">&times;</button>
                </div>
                
                <div className="space-y-4">
                    <div>
                        <label htmlFor="startDate" className="block text-sm font-medium text-neutral-700">Fecha de Inicio</label>
                        <input type="date" id="startDate" value={startDate} min={today} onChange={(e) => { setStartDate(e.target.value); if (e.target.value > endDate) setEndDate(''); }} className="mt-1 block w-full rounded-md border-neutral-300 shadow-sm focus:border-primary focus:ring-primary sm:text-sm p-2" />
                    </div>
                    <div>
                        <label htmlFor="endDate" className="block text-sm font-medium text-neutral-700">Fecha de Fin</label>
                        <input type="date" id="endDate" value={endDate} min={startDate || today} onChange={(e) => setEndDate(e.target.value)} className="mt-1 block w-full rounded-md border-neutral-300 shadow-sm focus:border-primary focus:ring-primary sm:text-sm p-2" />
                    </div>
                </div>

                <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-sm">
                    <h4 className="font-semibold text-yellow-800 mb-2">Recordatorio de Requisitos:</h4>
                    <ul className="list-disc list-inside text-yellow-700 space-y-1">
                        <li>Ser mayor de 21 años.</li>
                        <li>Licencia de conducir vigente (mín. 2 años antigüedad).</li>
                        <li>DNI/Pasaporte vigente.</li>
                        <li>Tarjeta de crédito a nombre del titular.</li>
                    </ul>
                </div>

                {days > 0 && (
                    <div className="mt-6 p-4 bg-neutral-100 rounded-lg">
                        <h3 className="font-semibold text-lg">Resumen de la Reserva</h3>
                        <div className="flex justify-between mt-2"><span>Duración del alquiler:</span> <span>{days} día(s)</span></div>
                        <div className="flex justify-between mt-1"><span>Precio por día:</span> <span>{vehicle.precio_por_dia ? `S/${vehicle.precio_por_dia.toFixed(2)}` : 'N/A'}</span></div>
                        <hr className="my-2" />
                        <div className="flex justify-between font-bold text-xl"><span>Total Estimado:</span> <span>{total > 0 ? `S/${total.toFixed(2)}` : 'A consultar'}</span></div>
                    </div>
                )}
                {error && <p className="text-red-500 text-sm mt-4">{error}</p>}
                <div className="mt-6 flex justify-end space-x-3">
                    <button onClick={onClose} className="bg-neutral-200 text-neutral-800 px-4 py-2 rounded-md hover:bg-neutral-300">Cancelar</button>
                    <button onClick={handleBooking} disabled={isLoading || days <= 0 || !vehicle.precio_por_dia} className="bg-primary text-white px-4 py-2 rounded-md hover:bg-red-700 disabled:bg-neutral-400 flex items-center">
                        {isLoading && <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>}
                        {isLoading ? 'Procesando...' : auth?.user ? 'Confirmar Solicitud' : 'Continuar para Reservar'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default BookingModal;