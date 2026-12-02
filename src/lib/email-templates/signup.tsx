import * as React from 'react'
import { Button, Heading, Link, Section, Text } from '@react-email/components'
import { EmailContent, EmailFrame } from './frame'
import { button, fallbackUrl, features, footer, h1, link, muted, palette, text } from './styles'

interface SignupEmailProps {
  siteName: string
  siteUrl: string
  recipient: string
  confirmationUrl: string
}

export const SignupEmail = ({ siteName, recipient, confirmationUrl }: SignupEmailProps) => (
  <EmailFrame siteName={siteName} preview={`Confirme sua conta no ${siteName}`}>
    <EmailContent>
      <Heading style={h1}>Bem-vindo!</Heading>
      <Text style={{ ...muted, fontSize: '15px', margin: '20px 0' }}>
        Sua conta está quase pronta! Falta apenas confirmar seu endereço de e-mail para começar sua jornada.
      </Text>
      <Text style={text}>
        Prepare-se para explorar, capturar Pokémon, participar de torneios, competir em eventos e construir sua história no nosso universo.
      </Text>
      <Text style={muted}>Cadastro para <Link href={`mailto:${recipient}`} style={link}>{recipient}</Link>.</Text>
      <Section style={{ padding: '25px 0 5px' }}>
        <Button style={button} href={confirmationUrl}>CONFIRMAR MINHA CONTA</Button>
      </Section>
    </EmailContent>
    <Section style={features}>
      <Heading as="h2" style={{ color: palette.accent, textAlign: 'center', fontSize: '17px', margin: '0 0 22px' }}>O que espera por você?</Heading>
      <Text style={text}>⚔️ <strong>Torneios:</strong> dispute competições e conquiste seu lugar.</Text>
      <Text style={text}>🏆 <strong>Eventos:</strong> participe de desafios e conquiste recompensas.</Text>
      <Text style={text}>📖 <strong>Pokédex:</strong> explore e descubra novos Pokémon.</Text>
      <Text style={{ ...text, margin: '0' }}>💎 <strong>Economia:</strong> negocie, conquiste itens e evolua.</Text>
    </Section>
    <EmailContent>
      <Text style={muted}>Caso o botão não abra, copie este endereço e cole no mesmo navegador em que fez o cadastro:</Text>
      <Text style={fallbackUrl}><Link href={confirmationUrl} style={link}>{confirmationUrl}</Link></Text>
      <Text style={muted}>Se você não solicitou a criação desta conta, basta ignorar este e-mail.</Text>
      <Text style={footer}>Este é um e-mail automático de segurança. Não compartilhe seu link de confirmação.</Text>
    </EmailContent>
  </EmailFrame>
)

export default SignupEmail
