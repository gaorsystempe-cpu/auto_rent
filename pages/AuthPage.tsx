import React, { useState } from 'react';
import { supabase } from '../services/supabaseClient';

// ---
// !!! IMPORTANTE: Reemplaza estas URLs con tus webhooks reales de n8n !!!
// ---
// Este webhook debe:
// 1. Recibir un `phone` y un `name`.
// 2. Generar un código OTP (ej. 6 dígitos).
// 3. Guardar el código y el teléfono temporalmente (en una tabla de Supabase o caché).
// 4. Usar Evolution API para enviar el código al número de teléfono.
// 5. Responder con un JSON de éxito, ej: { "success": true }.
const N8N_SEND_OTP_WEBHOOK_URL = 'https://YOUR_N8N_INSTANCE/webhook/send-whatsapp-otp';

// Este webhook debe:
// 1. Recibir `phone`, `otp` y `name`.
// 2. Verificar si el OTP es correcto para ese teléfono.
// 3. Si es correcto:
//    a. Usar el **Supabase Admin Client** para crear o encontrar al usuario.
//    b. Generar una sesión para ese usuario (`supabase.auth.admin.generateLink`).
//    c. Devolver el objeto de sesión completo: { access_token, refresh_token, user }.
// 4. Si es incorrecto, devolver un error 401.
const N8N_VERIFY_OTP_WEBHOOK_URL = 'https://YOUR_N8N_INSTANCE/webhook/verify-whatsapp-otp';


const AuthPage: React.FC = () => {
    const [nombre, setNombre] = useState('');
    const [telefono, setTelefono] = useState('');
    const [otp, setOtp] = useState('');
    
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [otpSent, setOtpSent] = useState(false);

    const formatPhoneNumber = (number: string): string => {
        let cleanNumber = number.replace(/\D/g, '');
        if (cleanNumber.startsWith('51') && cleanNumber.length === 11) {
             cleanNumber = cleanNumber.substring(2);
        }
        if (cleanNumber.length === 9) {
            return `+51${cleanNumber}`;
        }
        if (number.startsWith('+')) {
            return number;
        }
        return number;
    }

    const handleSendOtp = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!nombre || !telefono) {
            setError('Por favor, ingresa tu nombre y número de teléfono.');
            return;
        }
        
        if (N8N_SEND_OTP_WEBHOOK_URL.includes('YOUR_N8N_INSTANCE')) {
            setError('Error de configuración: La URL del webhook de n8n no ha sido configurada en el código. Por favor, actualiza el archivo pages/AuthPage.tsx.');
            return;
        }

        setLoading(true);
        setError('');
        
        try {
            const formattedPhone = formatPhoneNumber(telefono);
            const response = await fetch(N8N_SEND_OTP_WEBHOOK_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ phone: formattedPhone, name: nombre }),
            });

            if (!response.ok) {
                 const errorData = await response.json().catch(() => ({ message: 'Error desconocido del servidor.' }));
                 throw new Error(errorData.message || 'No se pudo enviar el código. Verifica la conexión con n8n.');
            }

            setOtpSent(true);
        } catch (err: any) {
            console.error('OTP Send Error:', err);
            setError(`Error al enviar el código: ${err.message}`);
        } finally {
            setLoading(false);
        }
    };
    
    const handleVerifyOtp = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!otp) {
            setError('Por favor, ingresa el código que recibiste.');
            return;
        }

        if (N8N_VERIFY_OTP_WEBHOOK_URL.includes('YOUR_N8N_INSTANCE')) {
            setError('Error de configuración: La URL del webhook de n8n no ha sido configurada en el código. Por favor, actualiza el archivo pages/AuthPage.tsx.');
            return;
        }

        setLoading(true);
        setError('');
        
        try {
            const formattedPhone = formatPhoneNumber(telefono);

            const response = await fetch(N8N_VERIFY_OTP_WEBHOOK_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ phone: formattedPhone, otp: otp, name: nombre }),
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({ message: 'Error desconocido del servidor.' }));
                throw new Error(errorData.message || 'Código incorrecto o expirado.');
            }
            
            const sessionData = await response.json();

            if (!sessionData.access_token || !sessionData.refresh_token) {
                throw new Error('La respuesta del servidor n8n no es válida. No se pudo iniciar sesión.');
            }

            const { error: sessionError } = await supabase.auth.setSession({
                access_token: sessionData.access_token,
                refresh_token: sessionData.refresh_token,
            });

            if (sessionError) {
                throw new Error(`Error al establecer la sesión de Supabase: ${sessionError.message}`);
            }
            // El listener onAuthStateChange en App.tsx se encargará del resto (crear perfil, etc.)
        } catch (err: any) {
            console.error('OTP Verify Error:', err);
            setError(err.message);
        } finally {
             setLoading(false);
        }
    };

    const resetForm = () => {
        setOtpSent(false);
        setError('');
        setOtp('');
    }

    return (
        <div className="flex justify-center items-center py-12">
            <div className="w-full max-w-sm bg-white p-8 rounded-xl shadow-lg">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-neutral-800 mb-2">
                        {otpSent ? 'Verifica tu Número' : 'Accede para Continuar'}
                    </h2>
                    <p className="text-neutral-600 mb-8">
                        {otpSent 
                            ? `Ingresa el código de 6 dígitos enviado por WhatsApp a ${formatPhoneNumber(telefono)}` 
                            : 'Ingresa tus datos para enviarte un código de acceso.'}
                    </p>
                </div>
                
                {error && <p className="text-red-500 text-sm mb-4 bg-red-50 p-3 rounded-md text-center">{error}</p>}
                
                {!otpSent ? (
                    <form onSubmit={handleSendOtp} className="space-y-4">
                        <div>
                            <label htmlFor="nombre" className="block text-sm font-medium text-neutral-700">Nombre Completo</label>
                            <input 
                                id="nombre"
                                type="text" 
                                value={nombre}
                                onChange={(e) => setNombre(e.target.value)}
                                placeholder="Ej: Juan Pérez"
                                required
                                className="mt-1 block w-full rounded-md border-neutral-300 shadow-sm focus:border-primary focus:ring-primary sm:text-sm p-2"
                            />
                        </div>
                        <div>
                            <label htmlFor="telefono" className="block text-sm font-medium text-neutral-700">Número de WhatsApp</label>
                             <input 
                                id="telefono"
                                type="tel" 
                                value={telefono}
                                onChange={(e) => setTelefono(e.target.value)}
                                placeholder="987 654 321"
                                required
                                className="mt-1 block w-full rounded-md border-neutral-300 shadow-sm focus:border-primary focus:ring-primary sm:text-sm p-2"
                            />
                             <p className="text-xs text-neutral-500 mt-1">Se antepondrá el código de Perú (+51) si no se especifica.</p>
                        </div>
                        <button 
                            type="submit"
                            disabled={loading}
                            className="w-full flex items-center justify-center bg-primary text-white py-3 px-4 rounded-lg hover:bg-red-700 font-semibold transition-colors disabled:bg-neutral-400"
                        >
                            {loading ? 'Enviando...' : 'Enviar Código'}
                        </button>
                    </form>
                ) : (
                    <form onSubmit={handleVerifyOtp} className="space-y-4">
                        <div>
                            <label htmlFor="otp" className="block text-sm font-medium text-neutral-700">Código de 6 dígitos</label>
                            <input 
                                id="otp"
                                type="text"
                                inputMode="numeric"
                                pattern="\\d{6}"
                                maxLength={6}
                                value={otp}
                                onChange={(e) => setOtp(e.target.value)}
                                required
                                className="mt-1 block w-full rounded-md border-neutral-300 shadow-sm focus:border-primary focus:ring-primary sm:text-sm p-3 text-center text-2xl tracking-[.5em]"
                            />
                        </div>
                         <button 
                            type="submit"
                            disabled={loading}
                            className="w-full flex items-center justify-center bg-primary text-white py-3 px-4 rounded-lg hover:bg-red-700 font-semibold transition-colors disabled:bg-neutral-400"
                        >
                            {loading ? 'Verificando...' : 'Verificar y Continuar'}
                        </button>
                        <button 
                            type="button"
                            onClick={resetForm}
                            className="w-full text-center text-sm text-neutral-600 hover:text-primary mt-2"
                        >
                            Cambiar número
                        </button>
                    </form>
                )}

                <p className="text-xs text-neutral-500 mt-6 text-center">
                    Al continuar, aceptas nuestros Términos de Servicio y Política de Privacidad.
                </p>
            </div>
        </div>
    );
};

export default AuthPage;