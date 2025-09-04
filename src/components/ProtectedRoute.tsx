// components/ProtectedRoute.tsx
import React from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useCurrentUser } from '@/queries/auth'

export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { data: user, isLoading } = useCurrentUser()
  const location = useLocation()
    console.log(">>>>", user);
    
  if (isLoading) {
    return <div className="grid min-h-screen place-items-center text-sm text-gray-500">Checking session…</div>
  }

  if (!user) {
    const fullPath = `${location.pathname}${location.search}${location.hash}`
    const qs = new URLSearchParams({ redirect: fullPath }).toString()
    return (
      <Navigate
        to={`/login?${qs}`}      // e.g. /login?redirect=/reports?page=2#tab
        state={{ from: location }} // keep state too
        replace
      />
    )
  }

  return <>{children}</>
}
