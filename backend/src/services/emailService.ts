import transporter from '../config/email';

const FROM = process.env.SMTP_FROM || process.env.SMTP_USER || 'noreply@mamonttrade.ru';

const baseHtml = (content: string) => `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width"/></head>
<body style="margin:0;padding:0;background:#1a1a1a;font-family:'Segoe UI',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#1a1a1a;padding:40px 0;">
    <tr><td align="center">
      <table width="480" cellpadding="0" cellspacing="0" style="background:#252525;border-radius:16px;overflow:hidden;border:1px solid #333;">
        <!-- Header -->
        <tr>
          <td style="background:#1f1f1f;border-bottom:2px solid #e4bf2d;padding:20px 32px;text-align:center;">
            <span style="font-size:22px;font-weight:700;color:#ffffff;">Mamont</span><span style="font-size:22px;font-weight:700;color:#e4bf2d;">Trade</span>
          </td>
        </tr>
        <!-- Content -->
        <tr>
          <td style="padding:32px;">
            ${content}
          </td>
        </tr>
        <!-- Footer -->
        <tr>
          <td style="background:#1f1f1f;padding:16px 32px;text-align:center;border-top:1px solid #333;">
            <p style="margin:0;color:#555;font-size:12px;">Это автоматическое письмо, не отвечайте на него.</p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

const codeBlock = (code: string) => `
  <table width="100%" cellpadding="0" cellspacing="0" style="margin:24px 0;">
    <tr>
      ${code.split('').map(d => `
        <td align="center" style="width:60px;">
          <div style="
            width:52px;height:64px;
            background:#1f1f1f;
            border:2px solid #e4bf2d;
            border-radius:10px;
            font-size:32px;
            font-weight:700;
            color:#e4bf2d;
            line-height:64px;
            text-align:center;
            font-family:monospace;
          ">${d}</div>
        </td>`).join('')}
    </tr>
  </table>`;

export const emailService = {
  async sendVerificationEmail(to: string, code: string): Promise<void> {
    const html = baseHtml(`
      <h2 style="color:#fff;margin:0 0 8px;font-size:22px;">Подтверждение email</h2>
      <p style="color:#aaa;font-size:14px;margin:0 0 4px;">Спасибо за регистрацию на <b style="color:#e4bf2d;">MamontTrade</b>!</p>
      <p style="color:#aaa;font-size:14px;margin:0;">Введите этот 6-значный код на сайте:</p>
      ${codeBlock(code)}
      <p style="color:#666;font-size:12px;margin:0;">
        ⏱ Код действителен <b style="color:#e4bf2d;">10 минут</b>.<br>
        Если вы не регистрировались на MamontTrade — проигнорируйте это письмо.
      </p>
    `);

    await transporter.sendMail({
      from: `"MamontTrade" <${FROM}>`,
      to,
      subject: 'MamontTrade — Код подтверждения email',
      html,
    });
  },

  async sendPasswordResetEmail(to: string, code: string): Promise<void> {
    const html = baseHtml(`
      <h2 style="color:#fff;margin:0 0 8px;font-size:22px;">Сброс пароля</h2>
      <p style="color:#aaa;font-size:14px;margin:0 0 4px;">Вы запросили сброс пароля для вашего аккаунта.</p>
      <p style="color:#aaa;font-size:14px;margin:0;">Введите этот код на странице сброса пароля:</p>
      ${codeBlock(code)}
      <p style="color:#666;font-size:12px;margin:0;">
        ⏱ Код действителен <b style="color:#e4bf2d;">1 час</b>.<br>
        Если вы не запрашивали сброс — проигнорируйте это письмо.
      </p>
    `);

    await transporter.sendMail({
      from: `"MamontTrade" <${FROM}>`,
      to,
      subject: 'MamontTrade — Код сброса пароля',
      html,
    });
  },

  async sendBidNotification(to: string, lotName: string, bidAmount: number): Promise<void> {
    const html = baseHtml(`
      <h2 style="color:#fff;margin:0 0 16px;font-size:22px;">Новая ставка на ваш лот</h2>
      <p style="color:#aaa;font-size:15px;margin:0 0 8px;">На лот <b style="color:#fff;">${lotName}</b> поступила новая ставка:</p>
      <div style="background:#1f1f1f;border-radius:10px;padding:16px 24px;display:inline-block;margin:8px 0;">
        <span style="font-size:28px;font-weight:700;color:#e4bf2d;">${bidAmount.toFixed(2)} ₽</span>
      </div>
      <p style="color:#666;font-size:12px;margin:16px 0 0;">Войдите на сайт чтобы отследить аукцион.</p>
    `);

    await transporter.sendMail({
      from: `"MamontTrade" <${FROM}>`,
      to,
      subject: `MamontTrade — Новая ставка на лот "${lotName}"`,
      html,
    });
  },
};
