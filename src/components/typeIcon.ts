import { BroomIcon, DotsThreeCircleIcon, DropIcon, ElevatorIcon, EngineIcon, type Icon, LightningIcon, PlantIcon, SecurityCameraIcon, ShieldCheckIcon, SolarPanelIcon, WifiHighIcon, WrenchIcon } from '@/icons';

const icons: [RegExp, Icon][] = [
  [/elect/, LightningIcon],
  [/water/, DropIcon],
  [/cctv/, SecurityCameraIcon],
  [/watch|secur/, ShieldCheckIcon],
  [/clean/, BroomIcon],
  [/lift/, ElevatorIcon],
  [/garden/, PlantIcon],
  [/generator/, EngineIcon],
  [/solar/, SolarPanelIcon],
  [/internet|wifi/, WifiHighIcon],
  [/repair|general/, WrenchIcon],
];

// The picture for an expense type, by its code in the API
export const typeIcon = (code: string) => icons.find(([words]) => words.test(code))?.[1] ?? DotsThreeCircleIcon;
