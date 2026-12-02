import * as React from 'react'

import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Text,
} from '@react-email/components'
import { brand, button, container, footer, h1, main, text } from './styles'

interface MagicLinkEmailProps {
  siteName: string
  confirmationUrl: string
}

export const MagicLinkEmail = ({
  siteName,
  confirmationUrl,
}: MagicLinkEmailProps) => (
  <Html lang="pt-BR" dir="ltr">
    <Head />
    <Preview>Seu link de acesso ao {siteName}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Text style={brand}>{siteName}</Text>
        <Heading style={h1}>Seu link de acesso</Heading>
        <Text style={text}>
          Clique no botão abaixo para entrar na sua conta no {siteName}. Este link expira em poucos minutos.
        </Text>
        <Button style={button} href={confirmationUrl}>
          {`Entrar no ${siteName}`}
        </Button>
        <Text style={footer}>
          Se você não solicitou este acesso, pode ignorar esta mensagem com segurança.
        </Text>
      </Container>
    </Body>
  </Html>
)

export default MagicLinkEmail
