import { Resend } from 'resend';

const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null;

interface SendBriefingEmailParams {
  to: string;
  clientName: string;
  token: string;
  projectName: string;
}

export async function sendBriefingEmail({
  to,
  clientName,
  token,
  projectName,
}: SendBriefingEmailParams) {
  const briefingUrl = `${process.env.NEXT_PUBLIC_APP_URL}/briefing/${token}`;

  try {
    if (!resend) {
      console.warn('Serviço de email não configurado (RESEND_API_KEY ausente)');
      return { success: false, error: 'Email service not configured' };
    }

    await resend.emails.send({
      from: process.env.EMAIL_FROM || 'Agência Digital <noreply@agencia.com>',
      to,
      subject: `Briefing do Projeto: ${projectName}`,
      html: `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <style>
              body {
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
                line-height: 1.6;
                color: #333;
                max-width: 600px;
                margin: 0 auto;
                padding: 20px;
              }
              .container {
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                border-radius: 12px;
                padding: 40px;
                color: white;
                text-align: center;
              }
              h1 {
                margin: 0 0 20px 0;
                font-size: 28px;
              }
              p {
                margin: 15px 0;
                font-size: 16px;
              }
              .button {
                display: inline-block;
                background: white;
                color: #667eea;
                text-decoration: none;
                padding: 14px 32px;
                border-radius: 8px;
                font-weight: 600;
                margin: 20px 0;
                font-size: 16px;
              }
              .footer {
                margin-top: 30px;
                padding-top: 20px;
                border-top: 1px solid rgba(255,255,255,0.3);
                font-size: 14px;
                opacity: 0.9;
              }
            </style>
          </head>
          <body>
            <div class="container">
              <h1>🎨 Olá ${clientName}!</h1>
              <p>Estamos muito felizes em trabalhar no seu projeto <strong>${projectName}</strong>!</p>
              <p>Para começarmos da melhor forma, precisamos que você preencha um briefing rápido sobre o seu negócio.</p>
              <a href="${briefingUrl}" class="button">Preencher Briefing</a>
              <p style="font-size: 14px; margin-top: 20px;">⏱️ O processo leva cerca de 5 minutos</p>
              <div class="footer">
                <p>Este link é único e seguro. Você pode salvá-lo e continuar depois se preferir.</p>
              </div>
            </div>
          </body>
        </html>
      `,
    });

    return { success: true };
  } catch (error) {
    console.error('Erro ao enviar email:', error);
    return { success: false, error };
  }
}
