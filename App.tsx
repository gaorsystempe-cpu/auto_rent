

import React, { useState, useCallback, useMemo, useEffect } from 'react';
import HomePage from './pages/HomePage';
import AdminPage from './pages/AdminPage';
import ProfilePage from './pages/ProfilePage';
import AuthPage from './pages/AuthPage';
import Header from './components/Header';
import Footer from './components/Footer';
import SplashScreen from './components/SplashScreen'; // New component
import { Vehiculo, Cliente } from './types';
import { supabase } from './services/supabaseClient';
import { User as SupabaseUser } from '@supabase/supabase-js';


export type User = {
  id: string;
  phone?: string;
  nombre: string;
  role: 'cliente' | 'admin';
};

export type View = 
  | { name: 'home'; openBookingFor?: Vehiculo; bookingDates?: { startDate: string; endDate: string }; }
  | { name: 'auth' }
  | { name: 'profile' }
  | { name: 'admin' }
  | { name: 'booking'; vehicle: Vehiculo };

export const AuthContext = React.createContext<{
  user: User | null;
  supabaseUser: SupabaseUser | null;
  logout: () => void;
} | null>(null);

const MissingCredentials: React.FC = () => (
    <div className="flex items-center justify-center min-h-screen bg-neutral-100">
        <div className="max-w-2xl p-8 bg-white shadow-lg rounded-lg text-center border-t-4 border-primary">
            <h1 className="text-3xl font-bold text-neutral-800 mb-4">Configuración Requerida</h1>
            <p className="text-neutral-600 mb-6">
                La aplicación no puede conectarse a Supabase. Parece que las credenciales no se han configurado correctamente.
            </p>
            <div className="bg-neutral-50 p-4 rounded-md text-left font-mono text-sm">
                <p className="font-semibold">Por favor, sigue estos pasos:</p>
                <ol className="list-decimal list-inside mt-2 space-y-1">
                    <li>Abre el archivo: <code className="bg-red-100 text-red-800 p-1 rounded">services/supabaseClient.ts</code></li>
                    <li>Reemplaza <code className="bg-red-100 text-red-800 p-1 rounded">'YOUR_SUPABASE_URL'</code> con la URL de tu proyecto de Supabase.</li>
                    <li>Reemplaza <code className="bg-red-100 text-red-800 p-1 rounded">'YOUR_SUPABASE_ANON_KEY'</code> con la "anon key" de tu proyecto.</li>
                </ol>
            </div>
            <p className="text-sm text-neutral-500 mt-6">
                Encontrarás estas credenciales en el panel de tu proyecto de Supabase, en la sección de "Configuración del Proyecto" &gt; "API".
            </p>
        </div>
    </div>
);


const App: React.FC = () => {
  if (!supabase) {
    return <MissingCredentials />;
  }

  const [isSplashOpen, setIsSplashOpen] = useState(!sessionStorage.getItem('splashShown'));
  const [user, setUser] = useState<User | null>(null);
  const [supabaseUser, setSupabaseUser] = useState<SupabaseUser | null>(null);
  const [view, setView] = useState<View>({ name: 'home' });
  const [pendingBooking, setPendingBooking] = useState<{ vehicle: Vehiculo; dates: { startDate: string; endDate: string } } | null>(null);

  const handleCloseSplash = () => {
      sessionStorage.setItem('splashShown', 'true');
      setIsSplashOpen(false);
  };

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        setSupabaseUser(session?.user ?? null);
        if (session?.user) {
          const { data: profile, error } = await supabase
            .from('clientes')
            .select('*')
            .eq('id', session.user.id)
            .single();

          if (profile) {
            setUser({
              id: profile.id,
              phone: profile.telefono,
              nombre: profile.nombre,
              role: profile.role === 'admin' ? 'admin' : 'cliente',
            });
          } else if (error) {
             console.error("Error fetching profile, creating a new one:", error.message);
             // Profile doesn't exist, let's create it
             const nombreFromProvider = session.user.user_metadata.full_name || session.user.user_metadata.name || 'Nuevo Usuario';
             const { data: newProfileData, error: insertError } = await supabase
                .from('clientes')
                .insert({
                  id: session.user.id,
                  email: session.user.email!,
                  nombre: nombreFromProvider,
                  role: 'cliente',
                })
                .select()
                .single();
              if (newProfileData) {
                 setUser({
                    id: newProfileData.id,
                    phone: newProfileData.telefono,
                    nombre: newProfileData.nombre,
                    role: 'cliente'
                 });
              } else {
                 console.error("Error creating profile:", insertError?.message);
              }
          }
           
           if (pendingBooking) {
                setView({
                    name: 'home',
                    openBookingFor: pendingBooking.vehicle,
                    bookingDates: pendingBooking.dates,
                });
                setPendingBooking(null);
           } else if (view.name === 'auth') {
             setView({ name: 'home' });
           }
        } else {
          setUser(null);
        }
      }
    );
    return () => subscription.unsubscribe();
  }, [view.name, pendingBooking]);


  const logout = useCallback(async () => {
    await supabase.auth.signOut();
    setUser(null);
    setSupabaseUser(null);
    setView({ name: 'home' });
  }, []);

  const authContextValue = useMemo(() => ({ user, supabaseUser, logout }), [user, supabaseUser, logout]);

  const renderView = () => {
    switch (view.name) {
      case 'home':
        return <HomePage 
            setView={setView} 
            viewState={view}
            setPendingBooking={setPendingBooking}
            />;
      case 'auth':
        return <AuthPage />;
      case 'profile':
        return <ProfilePage />;
      case 'admin':
        return <AdminPage />;
      default:
        return <HomePage 
            setView={setView} 
            viewState={{ name: 'home' }}
            setPendingBooking={setPendingBooking}
            />;
    }
  };

  return (
    <AuthContext.Provider value={authContextValue}>
      <SplashScreen isOpen={isSplashOpen} onClose={handleCloseSplash} />
      <div className="flex flex-col min-h-screen font-sans text-neutral-800">
        <Header setView={setView} />
        <main className="flex-grow container mx-auto px-4 py-8">
          {renderView()}
        </main>
        <Footer />
      </div>
    </AuthContext.Provider>
  );
};

export default App;
