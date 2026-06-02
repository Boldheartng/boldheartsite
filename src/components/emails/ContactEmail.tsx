import * as React from 'react';
import { Body, Container, Head, Heading, Html, Preview, Text } from '@react-email/components';

export const ContactEmail = ({ name, email, message, phone }: any) => (
  <Html>
    <Head />
    <Preview>New Inquiry from {name}</Preview>
    <Body style={{ backgroundColor: '#ffffff', fontFamily: 'sans-serif' }}>
      <Container style={{ padding: '20px' }}>
        <Heading>New Website Inquiry</Heading>
        <Text><strong>From:</strong> {name} ({email})</Text>
        <Text><strong>Phone:</strong> {phone || 'N/A'}</Text>
        <Text><strong>Message:</strong></Text>
        <Text style={{ backgroundColor: '#f4f4f4', padding: '15px', borderRadius: '5px' }}>{message}</Text>
      </Container>
    </Body>
  </Html>
);