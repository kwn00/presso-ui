import type { SVGProps } from 'react';

const make = (d: string, spin = false) => function Icon({ className = '', ...rest }: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" className={`ps-icon ${spin ? 'ps-spin' : ''} ${className}`.trim().replace(/\s+/g, ' ')} {...rest}>
      <path d={d} />
    </svg>
  );
};

export const IconPlus = make('M10 3v14M3 10h14');
export const IconMinus = make('M3 10h14');
export const IconCheck = make('M4 10.5 8.5 15 16 6');
export const IconClose = make('M5 5l10 10M15 5 5 15');
export const IconChevron = make('M7.5 4l6 6-6 6');
export const IconDown = make('M4 7.5l6 6 6-6');
export const IconAlert = make('M10 3v8M10 16v.1');
export const IconInfo = make('M10 9v8M10 3.5v.1');
export const IconMore = make('M4 10h.1M10 10h.1M16 10h.1');
export const IconArrow = make('M3 10h14M11 4l6 6-6 6');
export const IconSearch = make('M9 3a6 6 0 1 0 0 12A6 6 0 0 0 9 3zM13.5 13.5 17 17');
export const IconSave = make('M5 17V3h10v14l-5-4z');
export const IconBold = make('M6 3h5a3.5 3.5 0 0 1 0 7H6zM6 10h6a3.5 3.5 0 0 1 0 7H6z');
export const IconList = make('M8 5h9M8 10h9M8 15h9M3 5h.1M3 10h.1M3 15h.1');
export const IconLink = make('M8 12l4-4M9 6l2-2a3.5 3.5 0 0 1 5 5l-2 2M11 14l-2 2a3.5 3.5 0 0 1-5-5l2-2');
export const IconImage = make('M3 4h14v12H3zM3 13l4-4 4 4 2-2 4 4');
export const IconSpinner = make('M17 10a7 7 0 1 1-3-5.7', true);
