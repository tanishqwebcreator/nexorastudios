import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateContactForm } from './src/utils/validation.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'nexora-studios' });
  });

  app.post('/api/contact', async (req, res) => {
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<
      string,
      unknown
    >;

    const payload = {
      fullName: typeof body.fullName === 'string' ? body.fullName : '',
      email: typeof body.email === 'string' ? body.email : '',
      company: typeof body.company === 'string' ? body.company : '',
      phone: typeof body.phone === 'string' ? body.phone : '',
      websiteUrl: typeof body.websiteUrl === 'string' ? body.websiteUrl : '',
      service: typeof body.service === 'string' ? body.service : '',
      budget: typeof body.budget === 'string' ? body.budget : '',
      timeline: typeof body.timeline === 'string' ? body.timeline : '',
      projectDetails: typeof body.projectDetails === 'string' ? body.projectDetails : '',
      briefSummary: typeof body.briefSummary === 'string' ? body.briefSummary : '',
      _gotcha: typeof body._gotcha === 'string' ? body._gotcha : '',
    };

    const validation = validateContactForm(payload);

    if (validation.isSpamBot) {
      return res.status(200).json({
        ok: true,
        mode: 'delivered',
        message: 'Thank you — your inquiry has been received.',
      });
    }

    if (!validation.valid) {
      return res.status(400).json({
        ok: false,
        errors: validation.errors,
        message: 'Please review the required fields in the inquiry form.',
      });
    }

    const resendKey = process.env.RESEND_API_KEY?.trim();
    const webhookUrl = process.env.CONTACT_WEBHOOK_URL?.trim();
    const toEmail = process.env.CONTACT_TO_EMAIL?.trim();

    if (resendKey && toEmail) {
      try {
        const emailText = [
          `Full Name: ${payload.fullName}`,
          `Email: ${payload.email}`,
          payload.company ? `Company: ${payload.company}` : null,
          payload.phone ? `Phone: ${payload.phone}` : null,
          payload.websiteUrl ? `Website URL: ${payload.websiteUrl}` : null,
          `Service: ${payload.service}`,
          `Budget: ${payload.budget}`,
          `Timeline: ${payload.timeline}`,
          payload.briefSummary ? `Brief Summary: ${payload.briefSummary}` : null,
          '',
          'Project Details:',
          payload.projectDetails,
        ]
          .filter((line): line is string => line !== null)
          .join('\n');

        const response = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${resendKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: 'Nexora Studios <onboarding@resend.dev>',
            to: [toEmail],
            reply_to: payload.email,
            subject: `New Nexora Studios Project Inquiry — ${payload.fullName}`,
            text: emailText,
          }),
        });

        if (!response.ok) {
          return res.status(502).json({
            ok: false,
            message: 'The email service could not deliver this inquiry. Please try again shortly.',
          });
        }

        return res.json({
          ok: true,
          mode: 'delivered',
          message: 'Thank you — your inquiry has been sent to Nexora Studios.',
        });
      } catch {
        return res.status(502).json({
          ok: false,
          message: 'Unable to reach the email delivery service right now. Please try again.',
        });
      }
    }

    if (webhookUrl) {
      try {
        const response = await fetch(webhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...payload,
            receivedAt: new Date().toISOString(),
            source: 'nexora-studios-web',
          }),
        });

        if (!response.ok) {
          return res.status(502).json({
            ok: false,
            message: 'The configured webhook returned an error. Please try again shortly.',
          });
        }

        return res.json({
          ok: true,
          mode: 'delivered',
          message: 'Thank you — your inquiry has been received by Nexora Studios.',
        });
      } catch {
        return res.status(502).json({
          ok: false,
          message: 'Unable to reach the configured contact webhook.',
        });
      }
    }

    return res.json({
      ok: true,
      mode: 'integration_required',
      message:
        'Your inquiry passed validation locally. Mail delivery requires configuring RESEND_API_KEY + CONTACT_TO_EMAIL or CONTACT_WEBHOOK_URL in the server environment.',
    });
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build not found. Run npm run build.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Nexora Studios server listening on http://localhost:${PORT}`);
  });
}

startServer();
