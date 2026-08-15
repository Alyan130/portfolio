import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { Resend } from 'resend';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    return {
      server: {
        port: 3000,
        host: '0.0.0.0',
      },
      plugins: [
        react(),
        tailwindcss(),
        {
          name: 'api-contact-dev-server',
          configureServer(server) {
            server.middlewares.use('/api/contact', async (req, res) => {
              if (req.method !== 'POST') {
                res.statusCode = 405;
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify({ error: 'Method not allowed' }));
                return;
              }

              let bodyRaw = '';
              req.on('data', (chunk) => { bodyRaw += chunk; });
              req.on('end', async () => {
                try {
                  const currentEnv = loadEnv(server.config.mode, process.cwd(), '');
                  const apiKey = currentEnv.RESEND_API_KEY || process.env.RESEND_API_KEY;

                  if (!apiKey) {
                    res.statusCode = 500;
                    res.setHeader('Content-Type', 'application/json');
                    res.end(JSON.stringify({ error: 'RESEND_API_KEY is not configured in .env.local' }));
                    return;
                  }

                  const body = JSON.parse(bodyRaw || '{}');
                  const { name, email, message } = body;

                  if (!name || !email || !message) {
                    res.statusCode = 400;
                    res.setHeader('Content-Type', 'application/json');
                    res.end(JSON.stringify({ error: 'Name, email and message are all required.' }));
                    return;
                  }

                  const resend = new Resend(apiKey);
                  const fromEmail = currentEnv.CONTACT_FROM_EMAIL || process.env.CONTACT_FROM_EMAIL || 'Portfolio Contact <onboarding@resend.dev>';
                  const toEmail = 'alyankhi124@gmail.com';

                  const { data, error } = await resend.emails.send({
                    from: fromEmail,
                    to: [toEmail],
                    replyTo: email,
                    subject: `Portfolio enquiry from ${name}`,
                    text: `From: ${name} <${email}>\n\n${message}`,
                    html: `<p><strong>From:</strong> ${name} &lt;${email}&gt;</p><hr /><p style="white-space:pre-wrap">${message}</p>`
                  });

                  if (error) {
                    res.statusCode = 502;
                    res.setHeader('Content-Type', 'application/json');
                    res.end(JSON.stringify({ error: error.message || 'Could not send the message.' }));
                    return;
                  }

                  res.statusCode = 200;
                  res.setHeader('Content-Type', 'application/json');
                  res.end(JSON.stringify({ ok: true, data }));
                } catch (err: any) {
                  res.statusCode = 500;
                  res.setHeader('Content-Type', 'application/json');
                  res.end(JSON.stringify({ error: err.message || 'Internal server error.' }));
                }
              });
            });
          }
        }
      ],
      define: {
        'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
        'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY)
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      }
    };
});
