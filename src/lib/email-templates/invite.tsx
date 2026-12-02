import * as React from 'react'

import {
  Button,
  Heading,
  Link,
  Text,
} from '@react-email/components'
import { button, footer, h1, link, text } from './styles'

import { EmailFrame, EmailContent } from './frame'

interface InviteEmailProps {
  siteName: string
  siteUrl: string
  confirmationUrl: string
}

export const InviteEmail = ({
  siteName,
  siteUrl,
  confirmationUrl,
}: InviteEmailProps) => (
  <EmailFrame siteName={siteName} preview={`Você foi convidado para o ${siteName}`} tagline="VAMOS PROTEGER SUA CONTA">
    <EmailContent>
        <Heading style={h1}>Você recebeu um convite</Heading>
        <Text style={text}>
          Você foi convidado para criar sua conta no{' '}
          <Link href={siteUrl} style={link}>
            <strong>{siteName}</strong>
          </Link>
          . Clique no botão abaixo para aceitar o convite e concluir o acesso.
        </Text>
        <Button style={button} href={confirmationUrl}>
          Aceitar convite
        </Button>
        <Text style={footer}>
          Se você não esperava este convite, pode ignorar esta mensagem com segurança.
        </Text>
    </EmailContent>
  </EmailFrame>
)

export default InviteEmail
