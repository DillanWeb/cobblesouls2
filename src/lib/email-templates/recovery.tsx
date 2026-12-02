import * as React from 'react'

import {
  Button,
  Heading,
  Link,
  Text,
} from '@react-email/components'
import { button, fallbackUrl, footer, h1, link, muted, text } from './styles'

import { EmailFrame, EmailContent } from './frame'

interface RecoveryEmailProps {
  siteName: string
  confirmationUrl: string
}

export const RecoveryEmail = ({
  siteName,
  confirmationUrl,
}: RecoveryEmailProps) => (
  <EmailFrame siteName={siteName} preview={`Redefina sua senha no ${siteName}`} tagline="VAMOS PROTEGER SUA CONTA">
    <EmailContent>
        <Heading style={h1}>Redefinir senha</Heading>
        <Text style={text}>
          Recebemos uma solicitação para redefinir a senha da sua conta no {siteName}. Clique no botão abaixo para escolher uma nova senha.
        </Text>
        <Button style={button} href={confirmationUrl}>
          Escolher nova senha
        </Button>
        <Text style={muted}>
          Se o botão não abrir, copie este link e abra no mesmo navegador em que solicitou a recuperação:
        </Text>
        <Text style={fallbackUrl}>
          <Link href={confirmationUrl} style={link}>
            {confirmationUrl}
          </Link>
        </Text>
        <Text style={footer}>
          Se você não solicitou a redefinição de senha, ignore este e-mail. Sua senha atual continuará válida.
        </Text>
    </EmailContent>
  </EmailFrame>
)

export default RecoveryEmail
