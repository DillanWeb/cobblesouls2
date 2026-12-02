import * as React from 'react'

import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Text,
} from '@react-email/components'
import { brand, codeBox, container, footer, h1, main, text } from './styles'

interface ReauthenticationEmailProps {
  token: string
}

export const ReauthenticationEmail = ({ token }: ReauthenticationEmailProps) => (
  <Html lang="pt-BR" dir="ltr">
    <Head />
    <Preview>Seu código de verificação CobbleSouls</Preview>
    <Body style={main}>
      <Container style={container}>
        <Text style={brand}>CobbleSouls</Text>
        <Heading style={h1}>Confirme sua identidade</Heading>
        <Text style={text}>Use o código abaixo para confirmar esta ação na sua conta:</Text>
        <Text style={codeBox}>{token}</Text>
        <Text style={footer}>
          Este código expira em poucos minutos. Se você não fez esta solicitação, ignore este e-mail.
        </Text>
      </Container>
    </Body>
  </Html>
)

export default ReauthenticationEmail
