import * as React from 'react'

import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Html,
  Link,
  Preview,
  Text,
} from '@react-email/components'
import { brand, button, container, fallbackUrl, footer, h1, link, main, muted, text } from './styles'

interface SignupEmailProps {
  siteName: string
  siteUrl: string
  recipient: string
  confirmationUrl: string
}

export const SignupEmail = ({
  siteName,
  siteUrl,
  recipient,
  confirmationUrl,
}: SignupEmailProps) => (
  <Html lang="pt-BR" dir="ltr">
    <Head />
    <Preview>Confirme sua conta no {siteName}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Text style={brand}>{siteName}</Text>
        <Heading style={h1}>Confirme sua conta</Heading>
        <Text style={text}>
          Recebemos um cadastro para{' '}
          <Link href={`mailto:${recipient}`} style={link}>
            {recipient}
          </Link>{' '}
          no{' '}
          <Link href={siteUrl} style={link}>
            <strong>{siteName}</strong>
          </Link>
          . Confirme seu endereço para concluir o cadastro e entrar na sua conta.
        </Text>
        <Button style={button} href={confirmationUrl}>
          Confirmar minha conta
        </Button>
        <Text style={muted}>
          Caso o botão não abra, copie este endereço e cole no mesmo navegador em que fez o cadastro:
        </Text>
        <Text style={fallbackUrl}>
          <Link href={confirmationUrl} style={link}>
            {confirmationUrl}
          </Link>
        </Text>
        <Text style={footer}>
          Se você não realizou este cadastro, pode ignorar esta mensagem com segurança.
        </Text>
      </Container>
    </Body>
  </Html>
)

export default SignupEmail
