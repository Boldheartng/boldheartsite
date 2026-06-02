import * as React from 'react';
import {
  Body, Container, Head, Heading, Html, Link, Preview, Section, Text, Button
} from '@react-email/components';

interface TicketEmailProps {
  userName: string;
  eventName: string;
  ticketCode: string;
  eventDate: string;
  ticketUrl: string;
}

export const TicketEmail = ({
  userName,
  eventName,
  ticketCode,
  eventDate,
  ticketUrl,
}: TicketEmailProps) => (
  <Html>
    <Head />
    <Preview>Your ticket for {eventName}</Preview>
    <Body style={{ backgroundColor: '#f6f9fc', fontFamily: 'sans-serif' }}>
      <Container style={{ backgroundColor: '#ffffff', border: '1px solid #eee', borderRadius: '8px', padding: '40px', maxWidth: '600px', margin: '40px auto' }}>
        <Heading style={{ fontSize: '24px', fontWeight: 'bold', color: '#111418' }}>
          Registration Confirmed!
        </Heading>
        <Text style={{ fontSize: '16px', color: '#525f7f' }}>
          Hello {userName},
        </Text>
        <Text style={{ fontSize: '16px', color: '#525f7f' }}>
          You are successfully registered for <strong>{eventName}</strong>.
        </Text>
        
        <Section style={{ backgroundColor: '#f0f7ff', padding: '20px', borderRadius: '8px', margin: '20px 0' }}>
            <Text style={{ margin: '0', fontSize: '12px', color: '#137fec', textTransform: 'uppercase', fontWeight: 'bold' }}>Event Date</Text>
            <Text style={{ margin: '0 0 10px 0', fontSize: '16px', fontWeight: 'bold' }}>{eventDate}</Text>
            
            <Text style={{ margin: '0', fontSize: '12px', color: '#137fec', textTransform: 'uppercase', fontWeight: 'bold' }}>Ticket Code</Text>
            <Text style={{ margin: '0', fontSize: '24px', fontWeight: 'bold', fontFamily: 'monospace' }}>{ticketCode}</Text>
        </Section>

        <Button 
          style={{ backgroundColor: '#137fec', color: '#ffffff', padding: '12px 20px', borderRadius: '5px', fontWeight: 'bold', textDecoration: 'none' }}
          href={ticketUrl}
        >
          View Ticket & QR Code
        </Button>
        
        <Text style={{ fontSize: '12px', color: '#8898aa', marginTop: '20px' }}>
          Please present this code at the venue check-in.
        </Text>
      </Container>
    </Body>
  </Html>
);