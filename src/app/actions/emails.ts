'use server'

import { Resend } from 'resend';
import { TicketEmail } from '@/components/emails/TicketEmail';
import { ContactEmail } from '@/components/emails/ContactEmail';

const resend = new Resend(process.env.RESEND_API_KEY);
const ADMIN_EMAIL = 'your-email@gmail.com'; // Replace with your actual email
const FROM_EMAIL = 'BoldHeart <onboarding@resend.dev>'; // Use this until you verify a domain

// 1. Send Ticket Function
export async function sendTicketEmail(data: any) {
  try {
    const { email, full_name, event_title, ticket_code, event_date } = data;
    
    // Construct the public link to the ticket page
    const ticketUrl = `${process.env.NEXT_PUBLIC_SITE_URL}/events/ticket/${ticket_code}`;

    await resend.emails.send({
      from: FROM_EMAIL,
      to: [email], // Note: On Resend Free tier, you can only send to yourself until you verify a domain
      subject: `Your Ticket: ${event_title}`,
      react: TicketEmail({
        userName: full_name.split(' ')[0],
        eventName: event_title,
        ticketCode: ticket_code,
        eventDate: new Date(event_date).toLocaleDateString(),
        ticketUrl: ticketUrl
      }),
    });
    return { success: true };
  } catch (error) {
    console.error('Email Error:', error);
    return { success: false, error };
  }
}

// 2. Send Contact Form Function
export async function sendContactEmail(formData: FormData) {
  try {
    const name = formData.get('name') as string;
    const email = formData.get('email') as string;
    const message = formData.get('message') as string;
    const phone = formData.get('phone') as string;

    await resend.emails.send({
      from: FROM_EMAIL,
      to: [ADMIN_EMAIL],
      subject: `New Inquiry from ${name}`,
      replyTo: email,
      react: ContactEmail({ name, email, message, phone }),
    });
    return { success: true };
  } catch (error) {
    return { success: false, error };
  }
}