import type * as React from 'react'

// Email-safe inline tokens: the outer Body remains white across mail clients.
export const palette = {
  canvas: '#ffffff', surface: '#09152b', header: '#061126', band: '#071126',
  border: '#123b70', foreground: '#ffffff', text: '#dceaff', muted: '#a8bad3',
  subtle: '#7186a4', accent: '#00c8ff', primary: '#009dff', footer: '#040a15',
}
export const main: React.CSSProperties = {
  backgroundColor: palette.canvas, color: palette.text,
  fontFamily: 'Arial, Helvetica, sans-serif', margin: '0', padding: '35px 12px',
}
export const container: React.CSSProperties = {
  backgroundColor: palette.surface, border: `1px solid ${palette.border}`,
  borderRadius: '16px', margin: '0 auto', maxWidth: '580px', overflow: 'hidden',
}
export const header: React.CSSProperties = { backgroundColor: palette.header, padding: '30px 25px 20px', textAlign: 'center' }
export const logo: React.CSSProperties = { display: 'block', width: '100%', maxWidth: '340px', height: 'auto', border: '0', margin: '0 auto' }
export const brand: React.CSSProperties = { color: palette.accent, fontSize: '11px', fontWeight: 'bold', letterSpacing: '0', margin: '15px 0 0', textAlign: 'center' }
export const content: React.CSSProperties = { padding: '35px 30px 25px', textAlign: 'center' }
export const h1: React.CSSProperties = { color: palette.foreground, fontSize: '27px', fontWeight: 'bold', lineHeight: '1.25', margin: '0 0 20px' }
export const text: React.CSSProperties = { color: palette.text, fontSize: '14px', lineHeight: '1.65', margin: '0 0 18px' }
export const muted: React.CSSProperties = { color: palette.muted, fontSize: '13px', lineHeight: '1.6', margin: '20px 0 8px' }
export const fallbackUrl: React.CSSProperties = { fontSize: '12px', lineHeight: '1.6', margin: '0 0 20px', wordBreak: 'break-all', overflowWrap: 'anywhere' }
export const link: React.CSSProperties = { color: palette.accent, textDecoration: 'underline' }
export const button: React.CSSProperties = { backgroundColor: palette.primary, borderRadius: '9px', color: palette.foreground, display: 'inline-block', fontSize: '16px', fontWeight: 'bold', padding: '16px 24px', textDecoration: 'none', maxWidth: '100%', boxSizing: 'border-box' }
export const codeBox: React.CSSProperties = { backgroundColor: palette.header, border: `1px solid ${palette.border}`, borderRadius: '9px', color: palette.accent, fontFamily: 'Courier, monospace', fontSize: '26px', fontWeight: 'bold', letterSpacing: '0', margin: '0 0 24px', padding: '14px 20px', textAlign: 'center' }
export const footer: React.CSSProperties = { borderTop: `1px solid ${palette.border}`, color: palette.muted, fontSize: '12px', lineHeight: '1.75', margin: '24px 0 0', paddingTop: '20px' }
export const features: React.CSSProperties = { backgroundColor: palette.band, borderTop: `1px solid ${palette.border}`, borderBottom: `1px solid ${palette.border}`, padding: '25px', textAlign: 'left' }
export const footerBand: React.CSSProperties = { backgroundColor: palette.footer, borderTop: `1px solid ${palette.border}`, padding: '20px', textAlign: 'center' }
