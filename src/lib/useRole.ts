"use client";

import { useState, useEffect } from "react";
import { auth } from "./firebase";
import { signOut, User } from "firebase/auth";

export type UserRole = 'admin' | 'operator' | null;

export const useRole = () => {
  const [role, setRole] = useState<UserRole>(null);
  const [username, setUsername] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    if (!auth) {
      setLoading(false);
      return;
    }

    const unsubscribe = auth.onIdTokenChanged(async (currentUser: User | null) => {
      if (currentUser) {
        try {
          const idTokenResult = await currentUser.getIdTokenResult();
          const rawRole = idTokenResult.claims.role;
          const userRole: UserRole =
            rawRole === 'admin' || rawRole === 'operator' ? rawRole : null;
          const userUsername =
            typeof idTokenResult.claims.username === 'string'
              ? idTokenResult.claims.username
              : '';

          if (!userRole) {
            // Tolak akun tanpa custom claim role yang sah (misalnya hasil self-signup)
            setUser(null);
            setRole(null);
            setUsername('');
            await signOut(auth).catch(() => {});
          } else {
            setUser(currentUser);
            setRole(userRole);
            setUsername(userUsername);
          }
        } catch (error) {
          console.error("Error fetching claims", error);
          setUser(null);
          setRole(null);
          setUsername('');
        }
      } else {
        setUser(null);
        setRole(null);
        setUsername('');
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return { role, username, loading, isAdmin: role === 'admin', user };
};
