export const colors = {
  page: '#F4F7F6',
  card: '#FFFFFF',
  border: '#E2E8F0',
  fieldBorder: '#64748B',
  text: '#0F172A',
  muted: '#475569',
  white: '#FFFFFF',
  mint: '#ECFDF5',
  brand: '#10B981', // pictures only
  green: '#047857', // buttons, links, icons
  deepGreen: '#064E3B', // main card
  track: '#0B6B50', // behind the progress bar
  progress: '#34D399',
  gold: '#FBBF24', // money left and everyone has paid
  goldBack: '#FEF3C7',
  goldText: '#92400E',
  shape: '#E9EEF3', // while a page loads
  dot: '#94A3B8',
  red: '#9F1239',
};

export const status = {
  paid: { text: '#065F46', back: '#D1FAE5' },
  partPaid: { text: '#92400E', back: '#FEF3C7' },
  due: { text: '#9F1239', back: '#FFE4E6' },
  plain: { text: colors.muted, back: colors.shape },
};

export const space = { xs: 4, s: 8, m: 12, l: 20, xl: 32 };

export const maxWidth = 600; // on a tablet the screens stay in the middle

export const radius = { s: 8, m: 14, l: 20 };

// A white box on the page
export const box = {
  borderWidth: 1,
  borderColor: colors.border,
  borderRadius: radius.l,
  backgroundColor: colors.card,
  boxShadow: '0 1px 3px rgba(15, 23, 42, 0.05)',
};

export const fonts = {
  regular: 'Inter_400Regular',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
};
