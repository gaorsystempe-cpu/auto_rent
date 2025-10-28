import React, { useState } from 'react';
import { View } from '../App';
import { supabase } from '../services/supabaseClient';

interface AuthPageProps {
    setView: (view: View) => void;
}

const AuthPage: React.FC<AuthPageProps> = ({ setView }) => {
    const [isLogin, setIsLogin] = useState(true);
    
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [registrationSuccess, setRegistrationSuccess] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        setRegistrationSuccess(false);

        if (!/^\+[1-9]\d{1,14}$/.test(phone)) {
            setError('Por favor, introduce un número de teléfono válido con el código de país (ej: +51987654321).');
            setLoading(false);
            return;
        }

        if (isLogin) {
            const { error } = await supabase.auth.signInWithPassword({
                phone: phone,
                password,
            });
            if (error) {
                setError('El número de teléfono o la contraseña son incorrectos.');
            }
            // La navegación la maneja onAuthStateChange en App.tsx
        } else { // Proceso de Registro
            // 1. Generar contraseña temporal
            const tempPassword = Math.floor(100000 + Math.random() * 900000).toString();

            // 2. Registrar al usuario en Supabase
            const { data, error: signUpError } = await supabase.auth.signUp({
                phone: phone,
                password: tempPassword,
                options: {
                    data: {
                        nombre: name,
                    },
                },
            });

            if (signUpError) {
                setError(signUpError.message);
            } else if (data.user) {
                // 3. Llamar al webhook de n8n para enviar la contraseña por WhatsApp
                try {
                    // ---
                    // URL del webhook obtenida desde variables de entorno
                    // Se prueba con y sin el prefijo VITE_ para mayor compatibilidad
                    // ---
                    const N8N_WEBHOOK_URL = process.env.VITE_N8N_WEBHOOK_URL || process.env.N8N_WEBHOOK_URL;
                    
                    if (!N8N_WEBHOOK_URL) {
                        console.warn("La URL del webhook de n8n no está configurada. Saltando el envío de WhatsApp.");
                        // Aún así consideramos el registro como exitoso
                        setRegistrationSuccess(true);
                        setIsLogin(true);
                        setPassword('');
                        setLoading(false);
                        return;
                    }


                    // Por seguridad, se recomienda mover esta llamada a una Supabase Edge Function
                    // para no exponer la URL del webhook en el lado del cliente.
                    await fetch(N8N_WEBHOOK_URL, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            phone: phone,
                            password: tempPassword,
                            name: name,
                        }),
                    });

                    // 4. Actualizar la UI para el usuario
                    setRegistrationSuccess(true);
                    setIsLogin(true); // Cambiar a la vista de inicio de sesión
                    setPassword('');
                } catch (webhookError: any) {
                    console.error("Error al llamar al webhook de n8n:", webhookError);
                    setError("Registro exitoso, pero hubo un problema al enviar tu contraseña. Por favor, contacta a soporte.");
                }
            }
        }
        setLoading(false);
    };
    
    return (
        <div className="flex justify-center items-center py-12">
            <div className="w-full max-w-md bg-white p-8 rounded-xl shadow-lg">
                <div className="flex border-b border-gray-200 mb-6">
                    <button onClick={() => { setIsLogin(true); setRegistrationSuccess(false); setError(''); }} className={`flex-1 py-2 font-semibold ${isLogin ? 'text-primary border-b-2 border-primary' : 'text-neutral-500'}`}>Iniciar Sesión</button>
                    <button onClick={() => { setIsLogin(false); setRegistrationSuccess(false); setError(''); }} className={`flex-1 py-2 font-semibold ${!isLogin ? 'text-primary border-b-2 border-primary' : 'text-neutral-500'}`}>Registrarse</button>
                </div>

                {registrationSuccess && (
                    <div className="bg-green-100 border-l-4 border-green-500 text-green-700 p-4 mb-6 rounded-md" role="alert">
                        <p className="font-bold">¡Registro Exitoso!</p>
                        <p>Hemos enviado una contraseña a tu WhatsApp. Úsala para iniciar sesión.</p>
                    </div>
                )}
                
                <h2 className="text-2xl font-bold text-center mb-6">{isLogin ? '¡Bienvenido de Nuevo!' : 'Crear una Cuenta'}</h2>
                <form onSubmit={handleSubmit} className="space-y-6">
                    {!isLogin && (
                        <div>
                            <label htmlFor="name" className="block text-sm font-medium text-neutral-700">Nombre Completo</label>
                            <input id="name" type="text" value={name} onChange={e => setName(e.target.value)} required className="mt-1 block w-full rounded-md border-neutral-300 shadow-sm focus:border-primary focus:ring-primary p-2" />
                        </div>
                    )}
                    <div>
                        <label htmlFor="phone" className="block text-sm font-medium text-neutral-700">Número de Teléfono</label>
                        <input 
                            id="phone" 
                            type="tel" 
                            value={phone} 
                            onChange={e => setPhone(e.target.value)} 
                            required 
                            placeholder="+51987654321"
                            className="mt-1 block w-full rounded-md border-neutral-300 shadow-sm focus:border-primary focus:ring-primary p-2" />
                    </div>
                    {isLogin && (
                        <div>
                            <label htmlFor="password"className="block text-sm font-medium text-neutral-700">Contraseña</label>
                            <input id="password" type="password" value={password} onChange={e => setPassword(e.target.value)} required className="mt-1 block w-full rounded-md border-neutral-300 shadow-sm focus:border-primary focus:ring-primary p-2" />
                        </div>
                    )}

                    {error && <p className="text-red-500 text-sm text-center">{error}</p>}

                    <div>
                        <button type="submit" disabled={loading} className="w-full bg-primary text-white py-2 px-4 rounded-md hover:bg-red-700 font-semibold transition-colors disabled:bg-neutral-400">
                            {loading ? 'Procesando...' : isLogin ? 'Iniciar Sesión' : 'Registrarse y Recibir Contraseña'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AuthPage;