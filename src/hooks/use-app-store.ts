'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback, useMemo } from 'react';
import { onAuthStateChanged, signOut, type User as FirebaseUser } from 'firebase/auth';
import { auth } from '@/lib/firebase';

// NOTE: This is a simplified user object.
type User = { 
  phone: string | null;
  uid: string; 
};

const PREMIUM_USERS = ['+919414876196', '+918290776196'];

type AppState = {
  // Auth
  user: User | null;
  logout: () => void;
  isPremium: boolean;
  
  // Favourites
  favourites: string[];
  addFavourite: (id: string) => void;
  removeFavourite: (id: string) => void;
  isFavourite: (id: string) => boolean;

  // Language
  language: 'en' | 'hi';
  setLanguage: (lang: 'en' | 'hi') => void;
};

const AppContext = createContext<AppState | undefined>(undefined);

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [favourites, setFavourites] = useState<string[]>([]);
  const [language, setLanguageState] = useState<'en' | 'hi'>('en');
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
      const storedLanguage = localStorage.getItem('language');
      if (storedLanguage === 'hi' || storedLanguage === 'en') {
        setLanguageState(storedLanguage);
      }
    } catch (error) {
      console.error("Failed to parse from localStorage", error);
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

  const setLanguage = useCallback((lang: 'en' | 'hi') => {
    setLanguageState(lang);
    localStorage.setItem('language', lang);
  }, []);

  const isPremium = useMemo(() => {
    if (!user || !user.phone) return false;
    return PREMIUM_USERS.includes(user.phone);
  }, [user]);

  const value = useMemo(() => ({
    user,
    logout,
    isPremium,
    favourites,
    addFavourite,
    removeFavourite,
    isFavourite,
    language,
    setLanguage,
  }), [user, logout, isPremium, favourites, language, addFavourite, removeFavourite, isFavourite, setLanguage]);

  if (!isMounted) {
    // Render a skeleton or null while auth state is being determined
    return null;
  }

  return React.createElement(AppContext.Provider, { value }, children);
};

export const useAppStore = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppStore must be used within an AppProvider');
  }
  return context;
};
