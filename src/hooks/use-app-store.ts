'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { onAuthStateChanged, signOut, type User as FirebaseUser } from 'firebase/auth';
import { auth } from '@/lib/firebase';

// NOTE: This is a simplified user object.
type User = { 
  phone: string | null;
  uid: string; 
};

type AppState = {
  // Auth
  user: User | null;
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
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser: FirebaseUser | null) => {
      if (firebaseUser) {
        setUser({
          uid: firebaseUser.uid,
          phone: firebaseUser.phoneNumber
        });
      } else {
        setUser(null);
      }
      setIsMounted(true);
    });
    
    try {
      const storedFavourites = localStorage.getItem('favourites');
      if (storedFavourites) {
        setFavourites(JSON.parse(storedFavourites));
      }
    } catch (error) {
      console.error("Failed to parse favourites from localStorage", error);
    }

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, []);

  const logout = useCallback(() => {
    signOut(auth);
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
    // Render a skeleton or null while auth state is being determined
    return null;
  }

  return React.createElement(
    AppContext.Provider,
    {
      value: { user, logout, favourites, addFavourite, removeFavourite, isFavourite }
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
