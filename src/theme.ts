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

// Green gradients. evening is for the first screens, opening is behind the logo, top is for Home, soft is behind pictures.
export const gradients = {
  evening: `radial-gradient(circle at 85% 30%, ${colors.progress}66 0%, ${colors.progress}00 55%), linear-gradient(170deg, ${colors.deepGreen} 0%, ${colors.green} 62%, ${colors.brand} 100%)`,
  opening: `radial-gradient(circle at 50% 50%, ${colors.track}99 0%, ${colors.track}00 60%)`,
  top: `linear-gradient(165deg, ${colors.deepGreen} 25%, ${colors.green} 100%)`,
  soft: `linear-gradient(180deg, ${colors.mint} 0%, #C7F3DF 100%)`,
  shine: `linear-gradient(90deg, ${colors.white}00 0%, ${colors.white}B3 50%, ${colors.white}00 100%)`,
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
