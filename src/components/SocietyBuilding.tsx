import Svg, { Circle, G, Path, Rect, Text as SvgText } from 'react-native-svg';
import { colors, fonts } from '@/theme';

// The order in which windows light up while the name is typed
const lightOrder = [3, 7, 0, 5, 9, 4, 1, 8, 6, 2];
const stars = [[22, 30], [58, 74], [104, 22], [340, 24], [376, 62], [14, 118]];
const leaves = 'M0-26C-2-46-14-54-20-56C-22-42-14-32 0-26zM0-26C0-50 6-66 14-72C20-56 14-38 0-26zM0-26C8-40 18-44 26-44C24-32 14-26 0-26z';

function Plant({ x, flip = 1 }: { x: number; flip?: 1 | -1 }) {
  return (
    <G transform={`translate(${x} 240) scale(${flip} 1)`}>
      <Path d={leaves} fill={colors.progress} />
      <Path d="M-15-28H15L11 0H-11z" fill={colors.white} />
    </G>
  );
}

// The society in the evening. Windows light up while the name is typed.
export function SocietyBuilding({ name, placeholder = name }: { name: string; placeholder?: string }) {
  const board = name || placeholder;
  const size = Math.max(11, Math.min(24, 480 / board.length));
  const width = Math.max(180, Math.min(320, board.length * size * 0.6 + 40));
  return (
    <Svg width="100%" height="100%" viewBox="0 0 390 252" accessibilityLabel={board}>
      {stars.map(([x, y]) => (
        <Circle key={x} cx={x} cy={y} r={1.8} fill={colors.mint} />
      ))}
      <Circle cx={340} cy={96} r={34} fill={colors.gold} />
      <Circle cx={340} cy={96} r={26} fill="none" stroke={colors.goldBack} strokeWidth={2} />
      <Path d="M0 240V190H30V172H62V240zM330 240V180H356V200H390V240z" fill={colors.deepGreen} opacity={0.35} />
      <Path d="M130 66V52M260 66V52" stroke={colors.mint} strokeWidth={4} />
      <Rect x={74} y={66} width={242} height={174} rx={4} fill={colors.white} />
      <Rect x={64} y={62} width={262} height={10} rx={3} fill={colors.goldBack} />
      <Rect x={74} y={170} width={242} height={4} fill={colors.shape} />
      {lightOrder.map((turn, i) => {
        const x = 92 + (i % 5) * 45;
        const y = i < 5 ? 84 : 128;
        return <Rect key={i} x={x} y={y} width={26} height={30} rx={3} fill={turn < name.length ? colors.gold : colors.dot} />;
      })}
      <Path d="M168 240V190H222V240z" fill={colors.green} />
      <Path d="M195 190V240" stroke={colors.deepGreen} strokeWidth={2} />
      <Rect x={156} y={180} width={78} height={8} rx={3} fill={colors.deepGreen} />
      <Rect x={92} y={186} width={46} height={28} rx={3} fill={colors.goldBack} />
      <Rect x={252} y={186} width={46} height={28} rx={3} fill={colors.goldBack} />
      <Rect x={0} y={239} width={390} height={3} rx={1.5} fill={colors.mint} />
      <Plant x={44} />
      <Plant x={346} flip={-1} />
      <Rect x={195 - width / 2} y={4} width={width} height={50} rx={10} fill={colors.white} />
      <SvgText x={195} y={29 + size * 0.36} textAnchor="middle" fontFamily={fonts.bold} fontSize={size} fill={colors.deepGreen}>
        {board}
      </SvgText>
    </Svg>
  );
}
