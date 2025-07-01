'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';

// NOTE: This is a mock user object. In a real implementation with Firebase Auth,
// this would be the Firebase User object, which includes a `uid`.
type User = { 
  phone: string;
  uid: string; // Add UID for associating data with a user
};

type AppState = {
  // Auth
  user: User | null;
  login: (phone: string) => void;
  logout: () => void;
  
  // Favourites
  favourites: string[];
  addFavourite: (id: string) => void;
  removeFavourite: (id: string) => void;
  isFavourite: (id: string) => boolean;
};

const AppContext = createContext<AppState | undefined>(undefined);

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [favourites, setFavourites] = useState<string[]>([]);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
      const storedFavourites = localStorage.getItem('favourites');
      if (storedFavourites) {
        setFavourites(JSON.parse(storedFavourites));
      }
    } catch (error) {
      console.error("Failed to parse from localStorage", error);
    }
    setIsMounted(true);
  }, []);

  const login = useCallback((phone: string) => {
    // In a real Firebase Auth implementation, you would get the user object
    // from the auth result, which contains the actual UID.
    const newUser = { phone, uid: `mock-uid-for-${phone}` };
    setUser(newUser);
    localStorage.setItem('user', JSON.stringify(newUser));
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem('user');
  }, []);

  const addFavourite = useCallback((id: string) => {
    setFavourites(prev => {
      const newFavourites = [...prev, id];
      localStorage.setItem('favourites', JSON.stringify(newFavourites));
      return newFavourites;
    });
  }, []);

  const removeFavourite = useCallback((id: string) => {
    setFavourites(prev => {
      const newFavourites = prev.filter(favId => favId !== id);
      localStorage.setItem('favourites', JSON.stringify(newFavourites));
      return newFavourites;
    });
  }, []);

  const isFavourite = useCallback((id: string) => {
    return favourites.includes(id);
  }, [favourites]);

  if (!isMounted) {
    // You can render a loading skeleton here to avoid layout shift
    return null;
  }

  return React.createElement(
    AppContext.Provider,
    {
      value: { user, login, logout, favourites, addFavourite, removeFavourite, isFavourite }
    },
    children
  );
};

export const useAppStore = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppStore must be used within an AppProvider');
  }
  return context;
};
