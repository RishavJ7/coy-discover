declare module 'lucide-react' {
  import React from 'react';

  export interface LucideProps extends React.SVGProps<SVGSVGElement> {
    size?: string | number;
    color?: string;
    strokeWidth?: string | number;
  }

  export type Icon = React.FC<LucideProps>;

  export const Sparkles: Icon;
  export const Heart: Icon;
  export const X: Icon;
  export const RotateCcw: Icon;
  export const Layers: Icon;
  export const MapPin: Icon;
  export const Info: Icon;
  export const ChevronUp: Icon;
  export const ChevronDown: Icon;
  export const MessageCircle: Icon;
  export const MessageCircleHeart: Icon;
  export const Clock: Icon;
  export const Shield: Icon;
  export const ShieldCheck: Icon;
  export const HeartHandshake: Icon;
  export const Compass: Icon;
  export const Home: Icon;
  export const ArrowRight: Icon;
}
