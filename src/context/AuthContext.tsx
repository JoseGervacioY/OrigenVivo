import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { User, UserRole, VendorLocationType, VendorStatus } from '../types';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { SupabaseService } from '../services/supabaseService';
import { isStrongPassword } from '../lib/passwordPolicy';

interface RegisterData {
  name: string;
  email: string;
  password: string;
  captchaToken?: string;
  role: UserRole;
  phone: string;
  businessName?: string;
  producerType?: string;
  community?: string;
  vendorLocationType?: VendorLocationType;
  vendorLocationDescription?: string;
  address?: string;
  latitude?: number;
  longitude?: number;
  description?: string;
  profilePhoto?: File;
}

interface AuthContextType {
  user: User | null;
  users: User[];
  login: (email: string, password: string) => Promise<{ success: boolean; message?: string }>;
  register: (data: RegisterData) => Promise<{
    success: boolean;
    message?: string;
    user?: User;
    confirmationRequired?: boolean;
  }>;
  logout: () => void;
  deleteAccount: () => Promise<{ success: boolean; message?: string }>;
  updateUserStatus: (userId: string, status: VendorStatus) => Promise<void>;
  updateVendorLocationDescription: (description: string) => Promise<void>;
  deleteUser: (userId: string) => Promise<void>;
  refreshUsers: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const STORAGE_USERS = 'origen_vivo_users_v2';
const STORAGE_CURRENT = 'origen_vivo_session_v2';
const STORAGE_PASSWORDS = 'origen_vivo_passwords_v2';

const defaultAdmin: User = {
  id: 'admin_master',
  name: 'Administrador Origen Vivo',
  email: 'admin@origenvivo.mx',
  role: 'admin',
  createdAt: '2026-01-01T00:00:00.000Z',
};

const defaultProfilePhotos = new Set([
  'photo-1534528741775-53994a69daeb',
  'photo-1507003211169-0a1dd7228f2d',
]);

function removeDefaultProfilePhoto(storedUser: User): User {
  return storedUser.image && defaultProfilePhotos.has(storedUser.image)
    ? { ...storedUser, image: undefined }
    : storedUser;
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_CURRENT);
      if (stored) return JSON.parse(stored);
    } catch {
      // ignore
    }
    return null;
  });
  const currentUserId = user?.id;
  const [users, setUsers] = useState<User[]>(() => {
    if (isSupabaseConfigured) return [];

    try {
      const stored = localStorage.getItem(STORAGE_USERS);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map(removeDefaultProfilePhoto);
        }
      }
    } catch {
      // ignore
    }
    return [defaultAdmin];
  });

  const [passwords, setPasswords] = useState<Record<string, string>>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_PASSWORDS);
      if (stored) return JSON.parse(stored);
    } catch {
      // ignore
    }
    return { 'admin@origenvivo.mx': 'admin123' };
  });

  const refreshUsers = useCallback(async () => {
    if (!isSupabaseConfigured) return;
    try {
      const dbProfiles = await SupabaseService.getAllProfiles();
      setUsers(dbProfiles);
    } catch (err) {
      console.warn('Error al sincronizar perfiles de Supabase:', err);
    }
  }, []);

  // Escuchar sesión activa de Supabase
  useEffect(() => {
    if (!isSupabaseConfigured) return;

    // Obtener sesión inicial
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (session?.user) {
        const profile = await SupabaseService.getProfile(session.user.id);
        if (profile) {
          setUser(profile);
        }
      }
    });

    // Suscribirse a cambios de estado de autenticación
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session?.user) {
        const profile = await SupabaseService.getProfile(session.user.id);
        if (profile) {
          setUser(profile);
        }
      } else {
        // Solo resetear si no es el admin local predeterminado
        setUser(current => (current?.id === defaultAdmin.id ? current : null));
      }
    });

    refreshUsers();

    return () => {
      subscription.unsubscribe();
    };
  }, [refreshUsers]);

  useEffect(() => {
    if (!isSupabaseConfigured || !currentUserId || currentUserId === defaultAdmin.id) return;

    let active = true;
    let refreshing = false;

    const refreshCurrentProfile = async () => {
      if (refreshing) return;
      refreshing = true;
      try {
        const profile = await SupabaseService.getProfile(currentUserId);
        if (active && profile) {
          setUser(profile);
          setUsers(prev => {
            const exists = prev.some(existing => existing.id === profile.id);
            return exists
              ? prev.map(existing => existing.id === profile.id ? profile : existing)
              : [profile, ...prev];
          });
        }
      } catch (err) {
        console.warn('Error al actualizar el perfil de la cuenta:', err);
      } finally {
        refreshing = false;
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        void refreshCurrentProfile();
      }
    };

    window.addEventListener('focus', refreshCurrentProfile);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      active = false;
      window.removeEventListener('focus', refreshCurrentProfile);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [currentUserId]);

  // Persistir estado en LocalStorage como respaldo
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_USERS, JSON.stringify(users));
    } catch {
      // ignore
    }
  }, [users]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PASSWORDS, JSON.stringify(passwords));
    } catch {
      // ignore
    }
  }, [passwords]);

  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem(STORAGE_CURRENT, JSON.stringify(user));
      } else {
        localStorage.removeItem(STORAGE_CURRENT);
      }
    } catch {
      // ignore
    }
  }, [user]);

  const login = async (email: string, password: string): Promise<{ success: boolean; message?: string }> => {
    const cleanEmail = email.trim().toLowerCase();

    // Intentar inicio con Supabase si está disponible
    if (isSupabaseConfigured) {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });

        if (!error && data.user) {
          const profile = await SupabaseService.getProfile(data.user.id);
          if (profile) {
            setUser(profile);
            await refreshUsers();
            return { success: true };
          }
        } else if (error) {
          // Si el usuario no existe en Supabase, verificamos si es el admin local predeterminado
          if (cleanEmail === defaultAdmin.email.toLowerCase() && password === 'admin123') {
            setUser(defaultAdmin);
            return { success: true };
          }
          return {
            success: false,
            message:
              error.message === 'Invalid login credentials'
                ? 'Correo o contraseña incorrectos. Verifica tus credenciales.'
                : error.message,
          };
        }
      } catch (err: unknown) {
        console.warn('Fallo de conexión con Supabase Auth:', err);
      }
    }

    // Fallback local
    const existing = users.find(u => u.email.toLowerCase() === cleanEmail);
    if (!existing) {
      return { success: false, message: 'No existe ninguna cuenta con este correo electrónico.' };
    }

    const savedPassword = passwords[cleanEmail];
    if (savedPassword && savedPassword !== password) {
      return { success: false, message: 'La contraseña ingresada es incorrecta.' };
    }

    setUser(existing);
    return { success: true };
  };

  const register = async (data: RegisterData): Promise<{
    success: boolean;
    message?: string;
    user?: User;
    confirmationRequired?: boolean;
  }> => {
    if (
      !data.name.trim() ||
      !data.email.trim() ||
      !data.password.trim() ||
      !data.phone.trim()
    ) {
      return {
        success: false,
        message: 'Nombre, correo, contraseña y teléfono son obligatorios.',
      };
    }

    if (!isStrongPassword(data.password)) {
      return {
        success: false,
        message: 'La contraseña debe tener al menos 10 caracteres, mayúscula, minúscula, número y símbolo.',
      };
    }

    if (isSupabaseConfigured && !data.captchaToken) {
      return {
        success: false,
        message: 'Completa la verificación CAPTCHA antes de registrarte.',
      };
    }

    if (
      data.role === 'vendedor' &&
      (!data.businessName?.trim() ||
        !data.producerType?.trim() ||
        !data.community?.trim() ||
        !data.vendorLocationType ||
        (data.vendorLocationType === 'local_fisico' &&
          (!data.address?.trim() ||
            !Number.isFinite(data.latitude) ||
            !Number.isFinite(data.longitude))) ||
        (data.vendorLocationType === 'ambulante' &&
          (!data.vendorLocationDescription?.trim() ||
            data.vendorLocationDescription.trim().length > 300)) ||
        !data.description?.trim() ||
        !data.profilePhoto)
    ) {
      return {
        success: false,
        message: 'Para registrar un perfil de vendedor, completa todos sus datos y adjunta una foto.',
      };
    }

    const cleanEmail = data.email.trim().toLowerCase();

    // Registro con Supabase
    if (isSupabaseConfigured) {
      try {
        const { data: authData, error: authError } = await supabase.auth.signUp({
          email: cleanEmail,
          password: data.password,
          options: {
            captchaToken: data.captchaToken,
            data: {
              name: data.name.trim(),
              role: data.role,
              phone: data.phone?.trim() || null,
              businessName: data.businessName?.trim() || null,
              producerType: data.producerType?.trim() || 'Artesana / Artesano',
              community: data.community?.trim() || 'Maravatío, Michoacán',
              vendorLocationType: data.vendorLocationType || null,
              vendorLocationDescription: data.vendorLocationDescription?.trim() || null,
              address: data.address?.trim() || null,
              latitude: data.latitude ?? null,
              longitude: data.longitude ?? null,
              description: data.description?.trim() || null,
            },
          },
        });

        if (authError) {
          return { success: false, message: authError.message };
        }

        if (authData.user) {
          if (!authData.session) {
            return {
              success: true,
              confirmationRequired: true,
              message: data.profilePhoto
                ? 'La cuenta se creó, pero Supabase todavía requiere confirmar el correo y no se pudo subir la foto. Desactiva la confirmación de correo en Supabase antes de registrar la cuenta.'
                : 'La cuenta se creó. Revisa tu correo para confirmar el registro antes de iniciar sesión.',
            };
          }

          // Pequeña espera para que el trigger PostgreSQL cree el perfil
          await new Promise(r => setTimeout(r, 600));
          let profile = await SupabaseService.getProfile(authData.user.id);
          let uploadedImage: string | undefined;
          if (data.profilePhoto) {
            uploadedImage = await SupabaseService.uploadProfileImage(
              data.profilePhoto,
              authData.user.id
            );
            await SupabaseService.updateProfileImage(authData.user.id, uploadedImage);
            if (profile) {
              profile = { ...profile, image: uploadedImage };
            }
          }
          const activeUser = profile || {
            id: authData.user.id,
            name: data.name.trim(),
            email: cleanEmail,
            role: data.role,
            phone: data.phone?.trim(),
            businessName: data.businessName?.trim(),
            producerType: data.producerType?.trim(),
            community: data.community?.trim(),
            vendorLocationType: data.vendorLocationType,
            vendorLocationDescription: data.vendorLocationDescription?.trim(),
            address: data.address?.trim(),
            latitude: data.latitude,
            longitude: data.longitude,
            description: data.description?.trim(),
            image: uploadedImage,
            vendorStatus: data.role === 'vendedor' ? 'pendiente' : undefined,
            createdAt: new Date().toISOString(),
          };

          setUser(activeUser);
          setUsers(prev => [activeUser, ...prev.filter(u => u.id !== activeUser.id)]);
          return { success: true, user: activeUser };
        }
      } catch (err: unknown) {
        return {
          success: false,
          message: err instanceof Error ? err.message : 'No se pudo completar el registro.',
        };
      }
    }

    if (data.profilePhoto) {
      return {
        success: false,
        message: 'No se puede guardar una foto de perfil sin una conexión autenticada a Supabase.',
      };
    }

    // Fallback local
    if (users.some(u => u.email.toLowerCase() === cleanEmail)) {
      return { success: false, message: 'Ya existe una cuenta registrada con este correo electrónico.' };
    }

    const newUser: User = {
      id: `usr_${Date.now()}`,
      name: data.name.trim(),
      email: cleanEmail,
      role: data.role,
      phone: data.phone?.trim() || '',
      businessName: data.businessName?.trim(),
      producerType: data.producerType?.trim() || 'Artesano / Productor',
      community: data.community?.trim() || 'Maravatío, Michoacán',
      vendorLocationType: data.vendorLocationType,
      vendorLocationDescription: data.vendorLocationDescription?.trim(),
      address: data.address?.trim(),
      latitude: data.latitude,
      longitude: data.longitude,
      description: data.description?.trim() || '',
      vendorStatus: data.role === 'vendedor' ? 'pendiente' : undefined,
      createdAt: new Date().toISOString(),
    };

    setUsers(prev => [...prev, newUser]);
    setPasswords(prev => ({ ...prev, [cleanEmail]: data.password }));
    setUser(newUser);
    return { success: true, user: newUser };
  };

  const logout = async () => {
    if (isSupabaseConfigured) {
      try {
        await supabase.auth.signOut();
      } catch {
        // ignore
      }
    }
    setUser(null);
  };

  const deleteAccount = async (): Promise<{ success: boolean; message?: string }> => {
    if (!user) {
      return { success: false, message: 'No hay una sesión activa.' };
    }
    if (user.id === defaultAdmin.id) {
      return { success: false, message: 'La cuenta administrativa principal no puede eliminarse desde aquí.' };
    }

    if (isSupabaseConfigured) {
      try {
        const { error: rpcError } = await supabase.rpc('delete_own_account');

        if (rpcError) {
          return { success: false, message: `No se pudo eliminar la cuenta: ${rpcError.message}` };
        }
        await supabase.auth.signOut();
      } catch (err: unknown) {
        return {
          success: false,
          message: err instanceof Error ? err.message : 'No se pudo eliminar la cuenta.',
        };
      }
    } else {
      setPasswords(prev => {
        const next = { ...prev };
        delete next[user.email.toLowerCase()];
        return next;
      });
    }

    setUsers(prev => prev.filter(u => u.id !== user.id));
    setUser(null);
    localStorage.removeItem(STORAGE_CURRENT);
    return { success: true };
  };

  const updateUserStatus = async (userId: string, status: VendorStatus) => {
    if (isSupabaseConfigured) {
      await SupabaseService.updateVendorStatus(userId, status);
    }
    setUsers(prev =>
      prev.map(u => (u.id === userId ? { ...u, vendorStatus: status } : u))
    );
    if (user && user.id === userId) {
      setUser(prev => (prev ? { ...prev, vendorStatus: status } : null));
    }
  };

  const updateVendorLocationDescription = async (description: string) => {
    const cleanDescription = description.trim();
    if (
      !user ||
      user.role !== 'vendedor' ||
      user.vendorLocationType !== 'ambulante'
    ) {
      throw new Error('Solo un vendedor ambulante puede actualizar esta referencia.');
    }
    if (!cleanDescription || cleanDescription.length > 300) {
      throw new Error('La referencia debe tener entre 1 y 300 caracteres.');
    }

    if (isSupabaseConfigured) {
      await SupabaseService.updateVendorLocationDescription(user.id, cleanDescription);
    }

    setUser(current =>
      current?.id === user.id
        ? { ...current, vendorLocationDescription: cleanDescription }
        : current
    );
    setUsers(current =>
      current.map(existing =>
        existing.id === user.id
          ? { ...existing, vendorLocationDescription: cleanDescription }
          : existing
      )
    );
  };

  const deleteUser = async (userId: string) => {
    const targetUser = users.find(existing => existing.id === userId);
    if (!targetUser) {
      throw new Error('No se encontró el usuario que deseas eliminar.');
    }
    if (userId === user?.id || userId === defaultAdmin.id) {
      throw new Error('No puedes eliminar la cuenta con la que tienes activa la sesión.');
    }

    if (isSupabaseConfigured) {
      await SupabaseService.deleteUserAccount(userId);
    }

    setUsers(prev => prev.filter(u => u.id !== userId));
    setPasswords(prev => {
      const next = { ...prev };
      delete next[targetUser.email.toLowerCase()];
      return next;
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        users,
        login,
        register,
        logout,
        deleteAccount,
        updateUserStatus,
        updateVendorLocationDescription,
        deleteUser,
        refreshUsers,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe ser utilizado dentro de un AuthProvider');
  }
  return context;
};
