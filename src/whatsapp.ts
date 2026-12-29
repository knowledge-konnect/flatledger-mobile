import { Linking } from 'react-native';

// Opens WhatsApp with the message ready. Without a phone number, WhatsApp asks whom to send it to.
export const openWhatsApp = (message: string, phone = '') => Linking.openURL(`https://wa.me/${phone && `91${phone}`}?text=${encodeURIComponent(message)}`);
