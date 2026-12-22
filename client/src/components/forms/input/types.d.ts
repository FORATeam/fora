import { InputHTMLAttributes } from 'react';

import type { IconProps } from 'components/icon/types';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  theme?: 'dark' | 'light' | 'transparent';
  status?: 'none' | 'valid' | 'error' | 'disabled';
  mode?: 'dashed' | 'normal';
  input?: Record<string, unknown>;
  meta?: Record<string, unknown>;
  icon?: IconProps['icon'];
}
