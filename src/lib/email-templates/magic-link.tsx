import * as React from 'react'

import {
  Button,
  Heading,
  Text,
} from '@react-email/components'
import { button, footer, h1, text } from './styles'

import { EmailFrame, EmailContent } from './frame'

interface MagicLinkEmailProps {
  siteName: string
  confirmationUrl: string
}

export const MagicLinkEmail = ({
  siteName,
  confirmationUrl,
}: MagicLinkEmailProps) => (
  <EmailFrame siteName={siteName} preview={`Seu link de acesso ao ${siteName}`} tagline="VAMOS PROTEGER SUA CONTA">
    <EmailContent>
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
    </EmailContent>
  </EmailFrame>
)

export default MagicLinkEmail
