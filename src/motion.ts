import { AccessibilityInfo } from 'react-native';

// Some people turn animations off on their phone
let off = false;
AccessibilityInfo.isReduceMotionEnabled().then((still) => (off = still), () => {});
export const isStill = () => off;
