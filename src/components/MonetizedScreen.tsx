import type { PropsWithChildren } from 'react';

// Web and iOS keep the regular screen; Android resolves the native implementation.
export default function MonetizedScreen({ children }: PropsWithChildren) {
  return <>{children}</>;
}
