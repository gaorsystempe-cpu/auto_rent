import React from 'react';

const StarIcon: React.FC<{ filled: boolean }> = ({ filled }) => (
    <svg className={`w-5 h-5 ${filled ? 'text-yellow-400' : 'text-neutral-300'}`} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
    </svg>
);

const QuoteIcon: React.FC = () => (
    <svg className="w-8 h-8 text-primary opacity-20 absolute top-4 right-4" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 16 16">
      <path d="M12 12a1 1 0 0 0 1-1V8.558a1 1 0 0 0-1-1h-1.388q0-.527.062-1.054.093-.558.31-.992t.559-.683q.34-.279.868-.279V3q-.868 0-1.52.372a3.3 3.3 0 0 0-1.085.992 4.9 4.9 0 0 0-.62 1.458A7.7 7.7 0 0 0 9 7.558V11a1 1 0 0 0 1 1zM4 12a1 1 0 0 0 1-1V8.558a1 1 0 0 0-1-1H2.612q0-.527.062-1.054.094-.558.31-.992t.559-.683q.34-.279.868-.279V3q-.868 0-1.52.372a3.3 3.3 0 0 0-1.085.992 4.9 4.9 0 0 0-.62 1.458A7.7 7.7 0 0 0 1 7.558V11a1 1 0 0 0 1 1z"/>
    </svg>
);

const testimonials = [
    {
        quote: "El servicio fue impecable de principio a fin. El auto estaba en perfectas condiciones y el proceso de entrega fue rapidísimo. ¡Totalmente recomendado para cualquier viaje!",
        name: "Carlos Mendoza",
        detail: "Alquiló un Toyota Fortuner",
        stars: 5,
        avatar: "https://randomuser.me/api/portraits/men/32.jpg"
    },
    {
        quote: "La mejor experiencia de alquiler que he tenido. El equipo fue súper amable y me ayudaron a elegir el vehículo perfecto para mi familia. Sin duda volveré a alquilar con Fapi's.",
        name: "Ana Lucía Torres",
        detail: "Alquiló una Hyundai Creta",
        stars: 5,
        avatar: "https://randomuser.me/api/portraits/women/44.jpg"
    },
    {
        quote: "Precios competitivos y una flota de vehículos muy moderna. Me gustó mucho la transparencia en el contrato y la facilidad para hacer la reserva online. ¡Excelente servicio!",
        name: "Javier Fernández",
        detail: "Alquiló un Kia Picanto",
        stars: 4,
        avatar: "https://randomuser.me/api/portraits/men/46.jpg"
    }
];

const TestimonialsSection: React.FC = () => {
    return (
        <section className="py-12 bg-neutral-50">
            <div className="container mx-auto px-4">
                <div className="text-center mb-10">
                    <h2 className="text-2xl md:text-3xl font-bold text-neutral-800">Lo Que Dicen Nuestros Clientes</h2>
                    <p className="mt-2 text-base text-neutral-600 max-w-2xl mx-auto">Experiencias reales de quienes confiaron en nosotros para su viaje.</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {testimonials.map((testimonial, index) => (
                        <div key={index} className="bg-white rounded-lg shadow-md p-6 flex flex-col relative transform hover:-translate-y-1 transition-transform duration-300">
                             <QuoteIcon />
                            <div className="flex-grow mb-4">
                                <div className="flex items-center mb-4">
                                    {[...Array(5)].map((_, i) => <StarIcon key={i} filled={i < testimonial.stars} />)}
                                </div>
                                <p className="text-neutral-600 italic text-sm">"{testimonial.quote}"</p>
                            </div>
                            <div className="flex items-center mt-auto pt-4 border-t border-neutral-200">
                                <img className="w-12 h-12 rounded-full object-cover mr-3" src={testimonial.avatar} alt={testimonial.name} />
                                <div>
                                    <p className="font-bold text-neutral-800">{testimonial.name}</p>
                                    <p className="text-sm text-neutral-500">{testimonial.detail}</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default TestimonialsSection;