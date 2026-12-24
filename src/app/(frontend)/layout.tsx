import React from 'react'
import type { Metadata } from 'next'
import './styles.css'
export const metadata: Metadata = { title: 'VyapaarSetu — Your AI procurement team', description: 'Small orders. Big buying power.', icons: '/favicon.svg' }
export default function RootLayout({ children }: { children: React.ReactNode }) { return <html lang="en" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{__html:`try{if(localStorage.getItem("vs-mode")==="night")document.documentElement.dataset.mode="night"}catch{}`}} /></head><body className="min-h-screen antialiased"><div id="root">{children}</div></body></html> }
