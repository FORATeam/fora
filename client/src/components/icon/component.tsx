import { FC } from 'react';

import cx from 'classnames';

import type { IconProps } from './types';

// The icon renders nested in the sized svg so its own root attributes, like fill="none", still beat fill-current.
export const Icon: FC<IconProps> = ({ icon: Svg, className = 'w-5 h-5', style }: IconProps) => (
  <svg
    className={cx({
      'fill-current': true,
      [className]: className,
    })}
    style={style}
  >
    <Svg width="100%" height="100%" />
  </svg>
);

export default Icon;
