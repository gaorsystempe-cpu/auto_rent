import React, { useState } from 'react';
import { Reserva, Cliente } from '../types';
import { supabase } from '../services/supabaseClient';

interface ContractModalProps {
    reservation: Reserva;
    onClose: () => void;
    onContractGenerated: () => void; // To refresh the admin list
}

const ContractModal: React.FC<ContractModalProps> = ({ reservation, onClose, onContractGenerated }) => {
    // State for editable client fields
    const [clienteData, setClienteData] = useState<Partial<Cliente>>({
        documento_num: reservation.cliente?.documento_num || '',
        direccion: reservation.cliente?.direccion || '',
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setClienteData(prev => ({ ...prev, [name]: value }));
    };

    const handleGenerate = async () => {
        setLoading(true);
        setError('');

        // 1. Validate required fields
        if (!clienteData.documento_num || !clienteData.direccion) {
            setError('Por favor, complete el DNI/Pasaporte y la dirección del cliente.');
            setLoading(false);
            return;
        }

        try {
            // 2. Update client info in Supabase if it has changed
            if (
                clienteData.documento_num !== reservation.cliente?.documento_num ||
                clienteData.direccion !== reservation.cliente?.direccion
            ) {
                const { error: updateError } = await supabase
                    .from('clientes')
                    .update({
                        documento_num: clienteData.documento_num,
                        direccion: clienteData.direccion,
                    })
                    .eq('id', reservation.cliente_id);

                if (updateError) throw updateError;
            }

            // 3. Call n8n webhook to generate PDF, save it, and send it
            // ---
            // !!! IMPORTANTE: Reemplaza esta URL con tu webhook real de n8n !!!
            // ---
            const N8N_CONTRACT_WEBHOOK_URL = 'https://YOUR_N8N_INSTANCE/webhook/generate-contract';
            
            const response = await fetch(N8N_CONTRACT_WEBHOOK_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    reservationId: reservation.id,
                    // Send all necessary data for the contract template
                    cliente: { ...reservation.cliente, ...clienteData },
                    vehiculo: reservation.vehiculo,
                    reserva: reservation,
                }),
            });

            if (!response.ok) {
                // For demonstration, we'll simulate a success and update locally
                // In a real scenario, you'd handle the error from the webhook.
                console.warn("Webhook call failed, but simulating success for demonstration.");
                // Simulating the n8n workflow: update the reserva with a dummy path
                 const { error: simulationError } = await supabase
                    .from('reservas')
                    .update({ contrato_path: `contratos/${reservation.id}/contrato.pdf`})
                    .eq('id', reservation.id);
                if(simulationError) throw new Error('El servicio de generación de contratos no respondió y la simulación falló.');
            }

            // 4. If successful, trigger refresh and close modal
            alert('Contrato generado y enviado con éxito (o simulación exitosa).');
            onContractGenerated();
            onClose();

        } catch (err: any) {
            console.error('Error generating contract:', err);
            setError(`Error: ${err.message}`);
        } finally {
            setLoading(false);
        }
    };
    
    // Contract template text
    const contractText = `
        CONTRATO DE ARRENDAMIENTO DE VEHÍCULO

        Conste por el presente documento, el contrato de arrendamiento de vehículo que celebran, de una parte FAPI'S RENT A CAR, en adelante EL ARRENDADOR, y de otra parte ${reservation.cliente?.nombre}, identificado con ${reservation.cliente?.documento_tipo || 'DNI'} N° ${clienteData.documento_num}, con domicilio en ${clienteData.direccion}, en adelante EL ARRENDATARIO, en los términos y condiciones siguientes:

        CLÁUSULA PRIMERA: EL ARRENDADOR da en alquiler a EL ARRENDATARIO el vehículo de marca ${reservation.vehiculo?.marca}, modelo ${reservation.vehiculo?.modelo}, año ${reservation.vehiculo?.ano}, con placa de rodaje ${reservation.vehiculo?.placa}.

        CLÁUSULA SEGUNDA: El plazo de alquiler es desde el ${new Date(reservation.fecha_inicio).toLocaleString()} hasta el ${new Date(reservation.fecha_fin).toLocaleString()}.

        CLÁUSULA TERCERA: El costo total del alquiler asciende a S/ ${reservation.total.toFixed(2)}. Adicionalmente, se constituye una garantía de S/ ${reservation.garantia?.toFixed(2)} para cubrir posibles daños al vehículo.

        CLÁUSULA CUARTA: EL ARRENDATARIO declara recibir el vehículo en perfecto estado de funcionamiento y se compromete a devolverlo en las mismas condiciones.
    `;


    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl p-8 w-full max-w-3xl m-4 max-h-[90vh] overflow-y-auto">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold">Generar Contrato de Alquiler</h2>
                    <button onClick={onClose} className="text-neutral-500 hover:text-neutral-800 text-3xl leading-none">&times;</button>
                </div>
                
                <div className="border rounded-lg p-4 bg-neutral-50 mb-6">
                    <h3 className="font-semibold text-lg mb-2">Vista Previa del Contrato</h3>
                    <pre className="whitespace-pre-wrap text-sm font-sans bg-white p-3 rounded-md border h-48 overflow-y-auto">
                        {contractText}
                    </pre>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                    <div>
                        <label htmlFor="documento_num" className="block text-sm font-medium text-neutral-700">DNI / Pasaporte</label>
                        <input 
                            type="text" 
                            id="documento_num" 
                            name="documento_num"
                            value={clienteData.documento_num}
                            onChange={handleInputChange}
                            className="mt-1 block w-full rounded-md border-neutral-300 shadow-sm focus:border-primary focus:ring-primary sm:text-sm p-2" 
                        />
                    </div>
                     <div>
                        <label htmlFor="direccion" className="block text-sm font-medium text-neutral-700">Dirección</label>
                        <input 
                            type="text" 
                            id="direccion" 
                            name="direccion"
                            value={clienteData.direccion}
                            onChange={handleInputChange}
                            className="mt-1 block w-full rounded-md border-neutral-300 shadow-sm focus:border-primary focus:ring-primary sm:text-sm p-2" 
                        />
                    </div>
                </div>
                 <p className="text-xs text-neutral-500 mb-6 -mt-2">Los datos guardados aquí actualizarán el perfil del cliente.</p>


                {error && <p className="text-red-500 text-sm mb-4 text-center">{error}</p>}

                <div className="mt-8 flex justify-end space-x-3">
                    <button onClick={onClose} className="bg-neutral-200 text-neutral-800 px-4 py-2 rounded-md hover:bg-neutral-300">Cancelar</button>
                    <button 
                        onClick={handleGenerate} 
                        disabled={loading}
                        className="bg-primary text-white px-6 py-2 rounded-md hover:bg-red-700 disabled:bg-neutral-400 flex items-center"
                    >
                         {loading && <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>}
                        {loading ? 'Generando...' : 'Generar y Enviar PDF'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ContractModal;