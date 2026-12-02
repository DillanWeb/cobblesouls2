import * as React from 'react'

import {
  Button,
  Heading,
  Link,
  Text,
} from '@react-email/components'
import { button, footer, h1, link, text } from './styles'

import { EmailFrame, EmailContent } from './frame'

interface EmailChangeEmailProps {
  siteName: string
  // oldEmail is the user's current address (HookData.OldEmail). For the
  // NEW-recipient half of a secure email_change fanout, `email` equals the
  // recipient (NEW), so the "from" line must render oldEmail to read
  // "from OLD to NEW" instead of "from NEW to NEW".
  oldEmail: string
  email: string
  newEmail: string
  confirmationUrl: string
}

export const EmailChangeEmail = ({
  siteName,
  oldEmail,
  newEmail,
  confirmationUrl,
}: EmailChangeEmailProps) => (
  <EmailFrame siteName={siteName} preview={`Confirme a alteração de e-mail no ${siteName}`} tagline="VAMOS PROTEGER SUA CONTA">
    <EmailContent>
        <Heading style={h1}>Confirme seu novo e-mail</Heading>
        <Text style={text}>
          Você solicitou a alteração do e-mail da sua conta no {siteName} de{' '}
          <Link href={`mailto:${oldEmail}`} style={link}>
            {oldEmail}
          </Link>{' '}
          para{' '}
          <Link href={`mailto:${newEmail}`} style={link}>
            {newEmail}
          </Link>
          .
        </Text>
        <Text style={text}>
          Clique no botão abaixo para confirmar esta alteração:
        </Text>
        <Button style={button} href={confirmationUrl}>
          Confirmar alteração de e-mail
        </Button>
        <Text style={footer}>
          Se você não solicitou esta alteração, proteja sua conta imediatamente alterando sua senha.
        </Text>
    </EmailContent>
  </EmailFrame>
)

export default EmailChangeEmail
