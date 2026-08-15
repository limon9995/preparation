// Delete/destructive-action button that asks for browser confirmation before calling
// the given Server Action — avoids building a full modal/dialog system just for "are you
// sure?" prompts, which is all delete actions in this admin panel need.
'use client';

import { useTransition } from 'react';
import { Button } from './Button';

export function ConfirmButton({
  action,
  confirmMessage,
  children = 'Delete',
}: {
  action: () => Promise<void>;
  confirmMessage: string;
  children?: React.ReactNode;
}) {
  const [pending, startTransition] = useTransition();

  return (
    <Button
      type="button"
      variant="danger"
      pending={pending}
      onClick={() => {
        if (window.confirm(confirmMessage)) {
          startTransition(() => {
            action();
          });
        }
      }}
    >
      {children}
    </Button>
  );
}
