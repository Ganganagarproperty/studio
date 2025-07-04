import Image from 'next/image';
import type { HTMLAttributes } from 'react';

export function Logo({
  className,
  ...props
}: HTMLAttributes<HTMLImageElement>) {
  return (
    <Image
      src="/logo.svg"
      alt="Ganganagar Property Logo"
      width={100} // Default width for intrinsic aspect ratio
      height={40}  // Default height for intrinsic aspect ratio
      className={className}
      priority
      {...props}
    />
  );
}
