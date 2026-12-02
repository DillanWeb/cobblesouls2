import type * as React from 'react'
import { Body, Container, Head, Html, Img, Preview, Section, Text } from '@react-email/components'
import emblem from '@/assets/cobblesouls-email-emblem.png.asset.json'
import { brand, container, content, footerBand, header, logo, main, muted, palette } from './styles'

// Mail clients require an absolute public URL; never use the preview origin.
const LOGO_URL = `https://cobblesouls2.lovable.app${emblem.url}`

export function EmailFrame({ preview, children, siteName = 'CobbleSouls', tagline = 'SUA JORNADA COMEÇA AQUI' }: {
  preview: string; children: React.ReactNode; siteName?: string; tagline?: string
}) {
  return (
    <Html lang="pt-BR" dir="ltr">
      <Head />
      <Preview>{preview}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Section style={header}>
            <Img src={LOGO_URL} alt={siteName} width="340" style={logo} />
            <Text style={brand}>{tagline}</Text>
          </Section>
          {children}
          <Section style={footerBand}>
            <Text style={{ ...brand, fontSize: '14px', margin: '0' }}>{siteName.toUpperCase()}</Text>
            <Text style={{ ...muted, fontSize: '11px', margin: '10px 0 0' }}>Sua aventura. Sua história. Sua alma.</Text>
            <Text style={{ ...muted, color: palette.subtle, fontSize: '10px', margin: '15px 0 0' }}>© {siteName} — Todos os direitos reservados.</Text>
          </Section>
        </Container>
      </Body>
    </Html>
  )
}

export function EmailContent({ children }: { children: React.ReactNode }) {
  return <Section style={content}>{children}</Section>
}
