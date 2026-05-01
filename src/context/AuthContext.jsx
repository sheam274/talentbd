/**
 * AuthContext.jsx
 *
 * Provides auth state globally across the app.
 * Exposes: user, userProfile, loading, login, signup, logout, isAdmin
 *
 * Usage:
 *   const { user, isAdmin, logout } = useAuth()
 */

import React, { createContext, useContext, useEffect, useState } from 'react'
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
} from 'firebase/auth'
import {
  doc, setDoc, getDoc, serverTimestamp,
} from 'firebase/firestore'
import { auth, db } from '../lib/firebase'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser]               = useState(null)
  const [userProfile, setUserProfile] = useState(null)
  const [loading, setLoading]         = useState(true)

  // Listen to Firebase auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser)
        // Fetch extended profile from Firestore
        const profileSnap = await getDoc(doc(db, 'users', firebaseUser.uid))
        setUserProfile(profileSnap.exists() ? profileSnap.data() : null)
      } else {
        setUser(null)
        setUserProfile(null)
      }
      setLoading(false)
    })
    return unsubscribe
  }, [])

  /**
   * Create a new user account.
   * @param {string} email
   * @param {string} password
   * @param {string} name - display name
   * @param {string} role - 'user' | 'admin'
   */
  const signup = async (email, password, name, role = 'user') => {
    const credential = await createUserWithEmailAndPassword(auth, email, password)
    const { uid } = credential.user

    // Set display name on Firebase Auth
    await updateProfile(credential.user, { displayName: name })

    // Save extended profile in Firestore
    const profile = {
      uid,
      name,
      email,
      role,             // 'user' or 'admin'
      createdAt: serverTimestamp(),
      cvCount:   0,
      jobsViewed: 0,
    }
    await setDoc(doc(db, 'users', uid), profile)
    setUserProfile(profile)

    return credential.user
  }

  /**
   * Sign in with email and password.
   */
  const login = async (email, password) => {
    const credential = await signInWithEmailAndPassword(auth, email, password)
    const profileSnap = await getDoc(doc(db, 'users', credential.user.uid))
    if (profileSnap.exists()) setUserProfile(profileSnap.data())
    return credential.user
  }

  /**
   * Sign out the current user.
   */
  const logout = () => signOut(auth)

  const isAdmin = userProfile?.role === 'admin'

  const value = {
    user,
    userProfile,
    loading,
    isAdmin,
    signup,
    login,
    logout,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
