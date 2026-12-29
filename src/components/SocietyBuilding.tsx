import Svg, { Circle, G, Path, Rect, Text as SvgText } from 'react-native-svg';
import { colors, fonts } from '@/theme';

// The order in which windows light up while the name is typed
const lightOrder = [3, 7, 0, 5, 9, 4, 1, 8, 6, 2];
const leaves = 'M0-26C-2-46-14-54-20-56C-22-42-14-32 0-26zM0-26C0-50 6-66 14-72C20-56 14-38 0-26zM0-26C8-40 18-44 26-44C24-32 14-26 0-26z';
const line = { stroke: colors.text, strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

function Plant({ x, flip = 1 }: { x: number; flip?: 1 | -1 }) {
  return (
    <G transform={`translate(${x} 240) scale(${flip} 1)`} {...line}>
      <Path d={leaves} fill={colors.brand} />
      <Path d="M-15-28H15L11 0H-11z" fill={colors.white} />
    </G>
  );
}

export function SocietyBuilding({ name, placeholder }: { name: string; placeholder: string }) {
  const board = name || placeholder;
  const size = Math.max(11, Math.min(24, 480 / board.length));
  const width = Math.max(180, Math.min(320, board.length * size * 0.6 + 40));
  return (
    <Svg width="100%" height="100%" viewBox="0 0 390 252" accessibilityLabel={board}>
      <G {...line} fill="none">
        <Path d="M14 240H376M64 66H326M130 66V52M260 66V52" />
        <Rect x={74} y={66} width={242} height={174} fill={colors.white} />
        {lightOrder.map((turn, i) => {
          const x = 92 + (i % 5) * 45;
          const y = i < 5 ? 82 : 128;
          return <Rect key={i} x={x} y={y} width={26} height={28} rx={3} fill={turn < name.length ? colors.progress : colors.page} />;
        })}
        <Path d="M168 240V190H222V240z" fill={colors.green} />
        <Path d="M195 190V240M156 182H234" />
        <Rect x={92} y={184} width={46} height={28} rx={3} fill={colors.mint} />
        <Rect x={252} y={184} width={46} height={28} rx={3} fill={colors.mint} />
        <Path d="M115 184V212M275 184V212M20 96C28 82 38 84 34 93C30 101 24 92 34 87C44 82 52 86 56 93M34 40V52M28 46H40" />
        <Circle cx={362} cy={30} r={5} />
        <Path d="M352 72Q353.500 79.500 361 81Q353.500 82.500 352 90Q350.500 82.500 343 81Q350.500 79.500 352 72z" fill={colors.white} />
        <Rect x={195 - width / 2} y={4} width={width} height={50} rx={8} fill={colors.deepGreen} />
      </G>
      <Plant x={44} />
      <Plant x={346} flip={-1} />
      <SvgText x={195} y={29 + size * 0.36} textAnchor="middle" fontFamily={fonts.bold} fontSize={size} fill={colors.white}>
        {board}
      </SvgText>
    </Svg>
  );
}
