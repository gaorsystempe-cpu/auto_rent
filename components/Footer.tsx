import React from 'react';

const Footer: React.FC = () => {
    return (
        <footer className="bg-neutral-800 text-white mt-auto">
            <div className="container mx-auto px-4 py-10">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center md:text-left">
                    <div>
                        <h3 className="text-lg font-bold mb-4">Fapi's Rent a Car</h3>
                        <p className="text-neutral-400">Tu socio de confianza para el alquiler de autos. Ofrecemos calidad, comodidad y seguridad en cada viaje.</p>
                    </div>
                    <div>
                        <h3 className="text-lg font-bold mb-4">Contacto</h3>
                        <ul className="space-y-2 text-neutral-300">
                            <li><a href="tel:+51123456789" className="hover:text-primary transition-colors">Teléfono: +51 987 654 321</a></li>
                            <li><a href="mailto:contacto@fapisrentacar.com" className="hover:text-primary transition-colors">Email: contacto@fapisrentacar.com</a></li>
                            <li><p>Dirección: Av. Principal 123, Lima, Perú</p></li>
                        </ul>
                    </div>
                    <div>
                        <h3 className="text-lg font-bold mb-4">Aceptamos Todos los Medios de Pago</h3>
                        <p className="text-neutral-400 mb-3">Paga como quieras, de forma fácil y segura.</p>
                        <div className="flex justify-center md:justify-start space-x-2">
                            <img src="https://img.icons8.com/color/48/000000/visa.png" alt="Visa" className="h-8 bg-white rounded-md p-1"/>
                            <img src="https://img.icons8.com/color/48/000000/mastercard.png" alt="Mastercard" className="h-8 bg-white rounded-md p-1"/>
                        </div>
                         <p className="text-xs text-neutral-500 mt-3">Transferencia, Efectivo, Pago Móvil, Tarjetas de Crédito/Débito.</p>
                    </div>
                </div>
                <div className="border-t border-neutral-700 mt-8 pt-6 text-center text-neutral-400 text-sm">
                    <p>&copy; {new Date().getFullYear()} Fapi's Rent a Car. Todos los derechos reservados.</p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;