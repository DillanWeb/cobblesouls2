import * as React from 'react'

import {
  Heading,
  Text,
} from '@react-email/components'
import { codeBox, footer, h1, text } from './styles'

import { EmailFrame, EmailContent } from './frame'

interface ReauthenticationEmailProps {
  token: string
}

export const ReauthenticationEmail = ({ token }: ReauthenticationEmailProps) => (
  <EmailFrame preview={`Seu código de verificação CobbleSouls`} tagline="VAMOS PROTEGER SUA CONTA">
    <EmailContent>
        <Heading style={h1}>Confirme sua identidade</Heading>
        <Text style={text}>Use o código abaixo para confirmar esta ação na sua conta:</Text>
        <Text style={codeBox}>{token}</Text>
        <Text style={footer}>
          Este código expira em poucos minutos. Se você não fez esta solicitação, ignore este e-mail.
        </Text>
    </EmailContent>
  </EmailFrame>
)

export default ReauthenticationEmail
