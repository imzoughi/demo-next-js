'use client';

// Démonstration des stories : un déclencheur ouvre le drawer, la connexion et la déconnexion changent l'état (sans provider).
import { useState } from 'react';
import { AccountDrawer, type AccountDrawerProps } from './AccountDrawer';

export function AccountDrawerDemo(props: Partial<AccountDrawerProps>) {
  const [open, setOpen] = useState(false);
  const [signedIn, setSignedIn] = useState(props.signedIn ?? false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Mon compte
      </button>
      <AccountDrawer
        {...props}
        open={open}
        signedIn={signedIn}
        onClose={() => setOpen(false)}
        onSignIn={() => setSignedIn(true)}
        onSignOut={() => {
          setSignedIn(false);
          setOpen(false);
        }}
        onNavigate={() => setOpen(false)}
      />
    </>
  );
}
