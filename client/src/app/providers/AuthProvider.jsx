import { useCallback, useEffect, useMemo, useState } from 'react'
import { apiClient } from '../../services/api/apiClient.js'
import { AuthContext } from './authContext.js'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  const refreshUser = useCallback(async () => {
    try {
      const response = await apiClient.get('/auth/me')
      setUser(response.data.data.user)
      return response.data.data.user
    } catch {
      setUser(null)
      return null
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    apiClient
      .get('/auth/me')
      .then((response) => {
        if (active) setUser(response.data.data.user)
      })
      .catch(() => {
        if (active) setUser(null)
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const login = useCallback(async (credentials) => {
    const response = await apiClient.post('/auth/login', credentials)
    const nextUser = response.data.data.user
    setUser(nextUser)
    return nextUser
  }, [])

  const register = useCallback(async (payload) => {
    const response = await apiClient.post('/auth/register', payload)
    const nextUser = response.data.data.user
    setUser(nextUser)
    return nextUser
  }, [])

  const logout = useCallback(async () => {
    try {
      await apiClient.post('/auth/logout')
    } finally {
      setUser(null)
    }
  }, [])

  const updateProfile = useCallback(async (updates) => {
    const response = await apiClient.patch('/auth/me', updates)
    const nextUser = response.data.data.user
    setUser(nextUser)
    return nextUser
  }, [])

  const deleteAccount = useCallback(async () => {
    await apiClient.delete('/auth/me')
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({
      user,
      isLoading,
      isAuthenticated: Boolean(user),
      login,
      register,
      logout,
      updateProfile,
      deleteAccount,
      refreshUser,
    }),
    [user, isLoading, login, register, logout, updateProfile, deleteAccount, refreshUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
