export interface Cliente {
  id: string;
  email?: string; // Email is now optional
  nombre: string;
  telefono?: string; // Phone is now optional
  documento_tipo?: string;
  documento_num?: string;
  direccion?: string;
  created_at: string;
  role?: 'admin' | 'cliente';
}

export type VehicleStatus = 'disponible' | 'reservado' | 'mantenimiento' | 'inactivo';
export type TransmissionType = 'automatico' | 'mecanico';

export interface Vehiculo {
  id: string;
  marca: string;
  modelo: string;
  ano: number;
  placa: string;
  categoria: string;
  descripcion?: string; // Added for UI purposes
  estado: VehicleStatus;
  kilometraje: number;
  mantenimiento_proximo?: string;
  seguro_vencimiento?: string;
  imagen_path: string;
  galleryImages?: string[]; // New field for the photo gallery
  created_at: string;
  precio_por_dia?: number; // Added for UI purposes, made optional
  transmision: TransmissionType; // New field for filtering
  pasajeros: number; // New field for details and comparison
}

export type ReservationStatus = 'pendiente' | 'cotizada' | 'confirmada' | 'en_curso' | 'finalizada' | 'cancelada';

export interface Reserva {
  id: string;
  cliente_id: string;
  vehiculo_id: string;
  fecha_inicio: string;
  fecha_fin: string;
  estado: ReservationStatus;
  total: number;
  pago_confirmado: boolean;
  contrato_path?: string;
  created_at: string;
  vehiculo?: Vehiculo; // For joining data
  cliente?: Cliente; // For joining data
  // New fields for quote details
  garantia?: number;
  kilometraje_incluido?: number;
  detalles_entrega?: string;
}