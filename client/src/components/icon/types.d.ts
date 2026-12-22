import type { FC, SVGProps } from 'react';

export interface IconProps {
  icon: FC<SVGProps<SVGSVGElement>>;
  className?: string;
  style?: unknown;
}
