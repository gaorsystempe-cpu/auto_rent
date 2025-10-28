import React, { useState } from 'react';
import { Reserva } from '../types';
import { supabase } from '../services/supabaseClient';

interface QuoteModalProps {
    reservation: Reserva;
    onClose: () => void;
    onSave: () => void;
}

const QuoteModal: React.FC<QuoteModalProps> = ({ reservation, onClose, onSave }) => {
    const [total, setTotal] = useState(reservation.total.toString());
    const [garantia, setGarantia] = useState(reservation.garantia?.toString() || '2000');
    const [kilometraje, setKilometraje] = useState(reservation.kilometraje_incluido?.toString() || '600');
    const [entrega, setEntrega] = useState(reservation.detalles_entrega || 'Delivery GRATIS');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSave = async () => {
        setLoading(true);
        setError('');

        const updatedReservation = {
            total: parseFloat(total),
            garantia: parseFloat(garantia),
            kilometraje_incluido: parseInt(kilometraje, 10),
            detalles_entrega: entrega,
            estado: 'cotizada' as const,
        };
        
        const { error: updateError } = await supabase
            .from('reservas')
            .update(updatedReservation)
            .eq('id', reservation.id);

        if (updateError) {
            setError('Error al guardar la cotización: ' + updateError.message);
            setLoading(false);
        } else {
            onSave();
            onClose();
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-50">
            <div className="bg-white rounded-lg shadow-xl p-8 w-full max-w-lg m-4">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold">Gestionar Reserva y Cotización</h2>
                    <button onClick={onClose} className="text-neutral-500 hover:text-neutral-800 text-3xl leading-none">&times;</button>
                </div>
                <div className="text-sm mb-4 bg-neutral-50 p-3 rounded-md">
                    <p><strong>Cliente:</strong> {reservation.cliente?.nombre}</p>
                    <p><strong>Vehículo:</strong> {reservation.vehiculo?.marca} {reservation.vehiculo?.modelo}</p>
                    <p><strong>Fechas:</strong> {new Date(reservation.fecha_inicio).toLocaleDateString()} al {new Date(reservation.fecha_fin).toLocaleDateString()}</p>
                </div>
                <div className="space-y-4">
                    <div>
                        <label htmlFor="total" className="block text-sm font-medium text-neutral-700">Costo del Alquiler (S/)</label>
                        <input type="number" id="total" value={total} onChange={e => setTotal(e.target.value)} className="mt-1 block w-full rounded-md border-neutral-300 shadow-sm focus:border-primary focus:ring-primary sm:text-sm p-2" />
                    </div>
                    <div>
                        <label htmlFor="garantia" className="block text-sm font-medium text-neutral-700">Garantía (S/)</label>
                        <input type="number" id="garantia" value={garantia} onChange={e => setGarantia(e.target.value)} className="mt-1 block w-full rounded-md border-neutral-300 shadow-sm focus:border-primary focus:ring-primary sm:text-sm p-2" />
                    </div>
                     <div>
                        <label htmlFor="kilometraje" className="block text-sm font-medium text-neutral-700">Kilometraje Incluido (km)</label>
                        <input type="number" id="kilometraje" value={kilometraje} onChange={e => setKilometraje(e.target.value)} className="mt-1 block w-full rounded-md border-neutral-300 shadow-sm focus:border-primary focus:ring-primary sm:text-sm p-2" />
                    </div>
                     <div>
                        <label htmlFor="entrega" className="block text-sm font-medium text-neutral-700">Detalles de Entrega</label>
                        <input type="text" id="entrega" value={entrega} onChange={e => setEntrega(e.target.value)} className="mt-1 block w-full rounded-md border-neutral-300 shadow-sm focus:border-primary focus:ring-primary sm:text-sm p-2" />
                    </div>
                </div>

                {error && <p className="text-red-500 text-sm mt-4">{error}</p>}

                <div className="mt-6 flex justify-end space-x-3">
                    <button onClick={onClose} className="bg-neutral-200 text-neutral-800 px-4 py-2 rounded-md hover:bg-neutral-300">Cancelar</button>
                    <button onClick={handleSave} disabled={loading} className="bg-primary text-white px-4 py-2 rounded-md hover:bg-red-700 disabled:bg-neutral-400">
                        {loading ? 'Guardando...' : 'Guardar y Enviar Cotización'}
                    </button>
                </div>
                 <p className="text-xs text-neutral-500 mt-4 text-center">Al guardar, el estado cambiará a "Cotizada" y se podrá notificar al cliente (vía n8n).</p>
            </div>
        </div>
    );
};

export default QuoteModal;
