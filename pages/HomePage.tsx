
import React, { useState, useEffect, useMemo } from 'react';
import { Vehiculo, Reserva, TransmissionType } from '../types';
import { supabase } from '../services/supabaseClient';
import VehicleCard from '../components/VehicleCard';
import BookingModal from '../components/BookingModal';
import ComparisonModal from '../components/ComparisonModal';
import VehicleDetailModal from '../components/VehicleDetailModal'; // Import new component
import ServicesSection from '../components/ServicesSection';
import RequirementsSection from '../components/RequirementsSection';
import CategoryFilter from '../components/CategoryFilter';
import TestimonialsSection from '../components/TestimonialsSection';
import { View } from '../App';

interface HomePageProps {
    setView: (view: View) => void;
    viewState: Extract<View, { name: 'home' }>;
    setPendingBooking: (booking: { vehicle: Vehiculo; dates: { startDate: string; endDate: string } } | null) => void;
}

const HomePage: React.FC<HomePageProps> = ({ setView, viewState, setPendingBooking }) => {
    const [vehicles, setVehicles] = useState<Vehiculo[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [selectedVehicle, setSelectedVehicle] = useState<Vehiculo | null>(null);
    const [vehicleForDetails, setVehicleForDetails] = useState<Vehiculo | null>(null);
    const [bookingSuccess, setBookingSuccess] = useState<Reserva | null>(null);
    
    // State for the welcome services modal
    const [isWelcomeModalOpen, setIsWelcomeModalOpen] = useState(false);
    
    // Filters State
    const [transmissionFilter, setTransmissionFilter] = useState<TransmissionType | 'todos'>('todos');
    const [categoryFilter, setCategoryFilter] = useState<'todos' | string>('todos');
    
    const [comparisonVehicle, setComparisonVehicle] = useState<Vehiculo | null>(null);

    useEffect(() => {
        // Show welcome/services modal on the very first visit
        if (!localStorage.getItem('welcomeModalShown')) {
            setIsWelcomeModalOpen(true);
        }

        const fetchVehicles = async () => {
            setLoading(true);
            const { data, error } = await supabase
                .from('vehiculos')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) {
                console.error('Error fetching vehicles:', error.message);
                setError('No se pudieron cargar los vehículos. Por favor, intente de nuevo más tarde.');
            } else {
                 // Sample long descriptions to ensure the "Read More" button is visible
                const sampleDescriptions = [
                    'Experimenta el lujo y la potencia en su máxima expresión. Este SUV de alta gama combina un diseño elegante con un rendimiento excepcional, ideal para viajes largos en familia o para causar una gran impresión en cualquier evento. Equipado con la última tecnología, asientos de cuero y un sistema de sonido premium.',
                    'El compañero perfecto para la ciudad. Este sedán compacto es increíblemente eficiente en consumo de combustible, fácil de estacionar y sorprendentemente espacioso por dentro. Ideal para el día a día, con conectividad moderna y características de seguridad avanzadas que te darán tranquilidad en cada trayecto.',
                    'Aventura sin límites. Esta camioneta 4x4 está diseñada para conquistar cualquier terreno, desde carreteras asfaltadas hasta los caminos más desafiantes. Con amplio espacio de carga, una suspensión robusta y un motor potente, es la elección perfecta para escapadas de fin de semana y exploraciones fuera de la ciudad.',
                    'Económico, confiable y divertido de conducir. Este hatchback es la opción inteligente para quienes buscan practicidad sin sacrificar estilo. Su tamaño compacto lo hace ágil en el tráfico, mientras que su interior bien diseñado ofrece comodidad y versatilidad para pasajeros y equipaje.',
                    'Lujo y espacio para toda la familia. Con tres filas de asientos, este SUV grande ofrece el máximo confort y seguridad para hasta 7 pasajeros. Disfruta de un viaje suave y silencioso, con todas las comodidades modernas como un sistema de entretenimiento trasero y climatizador de múltiples zonas.',
                ];

                 const vehiclesWithDetails = data.map((v, index) => ({
                    ...v,
                    descripcion: v.descripcion || sampleDescriptions[index % sampleDescriptions.length],
                    galleryImages: [
                        v.imagen_path,
                        'https://images.unsplash.com/photo-1555529669-e69e7aa0ba9e?q=80&w=870&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', // Interior Dashboard
                        'https://images.unsplash.com/photo-1580642831517-251c3c9e6919?q=80&w=870&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', // Back seats
                        'https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=80&w=870&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', // Side profile
                        'https://images.unsplash.com/photo-1617013511139-657b459814b1?q=80&w=735&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D'  // Trunk
                    ]
                }));
                setVehicles(vehiclesWithDetails as Vehiculo[]);
            }
            setLoading(false);
        };

        fetchVehicles();
    }, []);
    
    const handleCloseWelcomeModal = () => {
        setIsWelcomeModalOpen(false);
        localStorage.setItem('welcomeModalShown', 'true');
    };
    
    const availableCategories = useMemo(() => {
        const categories = new Set(vehicles.map(v => v.categoria));
        return Array.from(categories).sort((a: string, b: string) => {
            if (a.includes('Camionetas')) return -1;
            if (b.includes('Camionetas')) return 1;
            return a.localeCompare(b);
        });
    }, [vehicles]);

    const filteredVehicles = useMemo(() => {
        let tempVehicles = vehicles;
        if (categoryFilter !== 'todos') {
            tempVehicles = tempVehicles.filter(v => v.categoria === categoryFilter);
        }
        if (transmissionFilter !== 'todos') {
            tempVehicles = tempVehicles.filter(v => v.transmision === transmissionFilter);
        }
        return tempVehicles;
    }, [vehicles, categoryFilter, transmissionFilter]);

    useEffect(() => {
        if (viewState.openBookingFor) {
            setSelectedVehicle(viewState.openBookingFor);
        }
    }, [viewState.openBookingFor]);

    const handleOpenBookingModal = (vehicle: Vehiculo) => {
        if (vehicle.estado === 'disponible') {
            setSelectedVehicle(vehicle);
        }
    };
    
    const handleCloseBookingModal = () => setSelectedVehicle(null);
    const handleBookingSuccess = (reservation: Reserva) => setBookingSuccess(reservation);

    const handleAuthRequired = (startDate: string, endDate: string) => {
        if (selectedVehicle) {
            setPendingBooking({ vehicle: selectedVehicle, dates: { startDate, endDate } });
            handleCloseBookingModal();
            setView({ name: 'auth' });
        }
    };
    
    const handleOpenComparisonModal = (vehicle: Vehiculo) => setComparisonVehicle(vehicle);
    
    const handleViewDetails = (vehicle: Vehiculo) => setVehicleForDetails(vehicle);
    const handleCloseDetailsModal = () => setVehicleForDetails(null);
    const handleBookFromDetails = (vehicle: Vehiculo) => {
        handleCloseDetailsModal();
        handleOpenBookingModal(vehicle);
    };


    if (loading) return <div className="text-center py-10">Cargando vehículos...</div>;
    if (error) return <div className="text-center py-10 text-red-600 font-semibold">{error}</div>;
    
    return (
        <div>
            <ServicesSection 
                isOpen={isWelcomeModalOpen}
                onClose={handleCloseWelcomeModal}
            />
            
            {bookingSuccess && (
                <div className="bg-green-100 border-l-4 border-green-500 text-green-700 p-4 mb-6 rounded-md relative" role="alert">
                    <p className="font-bold">¡Solicitud Recibida!</p>
                    <p>Tu solicitud para el {bookingSuccess.vehiculo?.marca} {bookingSuccess.vehiculo?.modelo} ha sido enviada. Recibirás una confirmación por email en breve.</p>
                    <button onClick={() => setBookingSuccess(null)} className="absolute top-0 bottom-0 right-0 px-4 py-3 text-2xl leading-none">&times;</button>
                </div>
            )}

            <div 
                className="relative rounded-xl overflow-hidden mb-8 shadow-lg bg-cover bg-center"
                style={{ backgroundImage: "url('https://images.unsplash.com/photo-1552519507-da3b142c6e3d?q=80&w=2070&auto=format&fit=crop')" }}
            >
                <div className="absolute inset-0 bg-black bg-opacity-50"></div>
                <div className="relative z-10 text-center py-20 md:py-28 px-4">
                    <h1 className="text-4xl md:text-5xl font-extrabold text-white">Encuentra tu Auto Perfecto</h1>
                    <p className="mt-4 text-lg text-neutral-200 max-w-2xl mx-auto">Explora nuestra selección premium de vehículos para tu próxima aventura. Calidad, comodidad y confiabilidad garantizadas.</p>
                </div>
            </div>

            <div className="mt-16">
                 <div className="flex flex-col items-center mb-12">
                    <h2 className="text-3xl md:text-4xl font-bold text-neutral-800 text-center mb-8">Nuestro Catálogo</h2>
                    <CategoryFilter categories={availableCategories} selectedCategory={categoryFilter} onSelectCategory={setCategoryFilter} />
                    <div className="flex items-center space-x-2 bg-neutral-100 p-1.5 rounded-lg mt-8">
                        {(['todos', 'automatico', 'mecanico'] as const).map(type => (
                            <button
                                key={type}
                                onClick={() => setTransmissionFilter(type)}
                                className={`px-4 py-2 rounded-md text-sm font-semibold transition-colors ${
                                    transmissionFilter === type 
                                    ? 'bg-primary text-white shadow' 
                                    : 'text-neutral-600 hover:bg-neutral-200'
                                }`}
                            >
                                {type.charAt(0).toUpperCase() + type.slice(1)}
                            </button>
                        ))}
                    </div>
                </div>

                <div>
                    {filteredVehicles.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                            {filteredVehicles.map(vehicle => (
                                <VehicleCard 
                                    key={vehicle.id} 
                                    vehicle={vehicle} 
                                    onViewDetails={handleViewDetails}
                                    onBook={handleOpenBookingModal}
                                    onCompare={handleOpenComparisonModal}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-16 text-neutral-500 bg-neutral-50 rounded-lg">
                            <h3 className="mt-2 text-lg font-medium text-neutral-800">Sin resultados</h3>
                            <p className="mt-1 text-sm text-neutral-500">No se encontraron vehículos que coincidan con tu búsqueda.</p>
                        </div>
                    )}
                </div>
            </div>

            <TestimonialsSection />
            <RequirementsSection />
            
            {selectedVehicle && (
                <BookingModal 
                    vehicle={selectedVehicle} 
                    onClose={handleCloseBookingModal}
                    onBookingSuccess={handleBookingSuccess}
                    setView={setView}
                    onAuthRequired={handleAuthRequired}
                    initialStartDate={viewState.bookingDates?.startDate}
                    initialEndDate={viewState.bookingDates?.endDate}
                />
            )}

            {comparisonVehicle && (
                <ComparisonModal
                    vehicleA={comparisonVehicle}
                    allVehicles={vehicles}
                    onClose={() => setComparisonVehicle(null)}
                    onBook={(vehicle) => {
                        setComparisonVehicle(null);
                        handleOpenBookingModal(vehicle);
                    }}
                />
            )}

            {vehicleForDetails && (
                <VehicleDetailModal 
                    vehicle={vehicleForDetails}
                    onClose={handleCloseDetailsModal}
                    onBookNow={handleBookFromDetails}
                />
            )}
        </div>
    );
};

export default HomePage;
