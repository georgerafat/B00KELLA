import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT || "587"),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export async function sendEmail({
  to,
  subject,
  html,
  text,
}: {
  to: string;
  subject: string;
  html?: string;
  text?: string;
}) {
  try {
    const info = await transporter.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to,
      subject,
      html,
      text,
    });

    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error("Error sending email:", error);
    return { success: false, error };
  }
}

export async function sendWelcomeEmail(email: string, name: string) {
  return sendEmail({
    to: email,
    subject: "مرحباً بك في Bookella",
    html: `
      <div dir="rtl" style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1>مرحباً ${name}!</h1>
        <p>شكراً لك على الانضمام إلى Bookella. نحن سعداء بوجودك معنا!</p>
        <p>ابدأ استكشاف مجموعتنا الواسعة من الكتب واستمتع بتجربة قراءة رائعة.</p>
        <a href="${process.env.APP_URL}" style="display: inline-block; padding: 10px 20px; background: #007bff; color: white; text-decoration: none; border-radius: 5px; margin-top: 20px;">
          ابدأ التصفح
        </a>
      </div>
    `,
  });
}

export async function sendOrderConfirmationEmail(
  email: string,
  orderNumber: string,
  total: number
) {
  return sendEmail({
    to: email,
    subject: `تأكيد الطلب #${orderNumber}`,
    html: `
      <div dir="rtl" style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1>شكراً لك على طلبك!</h1>
        <p>تم استلام طلبك بنجاح.</p>
        <p><strong>رقم الطلب:</strong> ${orderNumber}</p>
        <p><strong>المبلغ الإجمالي:</strong> ${total.toFixed(2)} $</p>
        <p>سنقوم بإرسال تحديثات حول حالة طلبك عبر البريد الإلكتروني.</p>
        <a href="${process.env.APP_URL}/orders/${orderNumber}" style="display: inline-block; padding: 10px 20px; background: #007bff; color: white; text-decoration: none; border-radius: 5px; margin-top: 20px;">
          عرض الطلب
        </a>
      </div>
    `,
  });
}

export async function sendPasswordResetEmail(email: string, token: string) {
  const resetUrl = `${process.env.APP_URL}/auth/reset-password?token=${token}`;
  
  return sendEmail({
    to: email,
    subject: "إعادة تعيين كلمة المرور",
    html: `
      <div dir="rtl" style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1>إعادة تعيين كلمة المرور</h1>
        <p>لقد طلبت إعادة تعيين كلمة المرور لحسابك في Bookella.</p>
        <p>انقر على الرابط أدناه لإعادة تعيين كلمة المرور:</p>
        <a href="${resetUrl}" style="display: inline-block; padding: 10px 20px; background: #007bff; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0;">
          إعادة تعيين كلمة المرور
        </a>
        <p>إذا لم تطلب هذا، يمكنك تجاهل هذه الرسالة.</p>
        <p>ينتهي صلاحية هذا الرابط خلال 1 ساعة.</p>
      </div>
    `,
  });
}

