import type { PropsWithChildren } from 'react';

import cn from '@/designs/utils/cn';

export interface CardProps {
  className?: string;
}

function Card(_props: PropsWithChildren<CardProps>) {
  const { className, children } = _props;
  return (
    <div className={cn(['card bg-base-200', className])}>
      <div className="card-body gap-2 p-4">
        {children}
      </div>
    </div>
  );
}

export default Card;
