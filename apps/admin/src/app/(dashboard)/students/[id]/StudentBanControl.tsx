'use client';
// Ban/unban toggle for a student's account. Banning asks for confirmation (it immediately
// signs the student out and blocks login — see apps/api's JwtStrategy/AuthService ban
// checks); unbanning restores access and needs no confirmation.
import { useTransition } from 'react';
import type { AccountStatus } from '@prepstation/shared-types';
import { Button } from '@/components/ui/Button';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { banStudent, unbanStudent } from '@/actions/students.actions';

export function StudentBanControl({ userId, accountStatus }: { userId: string; accountStatus: AccountStatus }) {
  const [pending, startTransition] = useTransition();

  if (accountStatus === 'BANNED') {
    return (
      <Button
        type="button"
        variant="secondary"
        pending={pending}
        onClick={() => startTransition(() => unbanStudent(userId))}
      >
        Unban student
      </Button>
    );
  }

  return (
    <ConfirmButton
      action={banStudent.bind(null, userId)}
      confirmMessage="Ban this student? They will be immediately signed out and unable to log back in."
    >
      Ban student
    </ConfirmButton>
  );
}
