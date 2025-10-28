import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Vehiculo, Reserva, Cliente } from '../types';

// Se han insertado las credenciales de Supabase directamente para asegurar la conexión.
const supabaseUrl = 'https://lzmnctzlpuiyloppywkj.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imx6bW5jdHpscHVpeWxvcHB5d2tqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE1OTE4MjIsImV4cCI6MjA3NzE2NzgyMn0.7xZ074vgWhQyf1drjAg5RlbOztSX0p35U8QP1hDzzQ8';


// Definir la interfaz de la base de datos antes de usarla
interface Database {
  public: {
    Tables: {
      clientes: {
        Row: Cliente;
        Insert: {
          id: string;
          nombre: string;
          telefono?: string;
          email?: string;
          role?: 'admin' | 'cliente';
        };
        Update: Partial<Cliente>;
      };
      vehiculos: {
        Row: Vehiculo;
        Insert: Omit<Vehiculo, 'id' | 'created_at'>;
        Update: Partial<Vehiculo>;
      };
      reservas: {
        Row: Reserva;
        Insert: Omit<Reserva, 'id' | 'created_at' | 'vehiculo' | 'cliente'>;
        Update: Partial<Reserva>;
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
  };
}


let supabaseClient: SupabaseClient<Database> | null = null;

// Solo intentar crear el cliente si las variables de entorno están presentes
if (supabaseUrl && supabaseAnonKey) {
    try {
        supabaseClient = createClient<Database>(supabaseUrl, supabaseAnonKey, {
          db: {
            schema: 'public', // Explicitly specify the schema
          }
        });
    } catch (error) {
        console.error("Error al inicializar el cliente de Supabase:", error);
    }
} else {
    console.error("Las variables de entorno de Supabase (SUPABASE_URL, SUPABASE_ANON_KEY) no están definidas.");
}


export const supabase = supabaseClient;