'use client';

// En-tête commun aux pages du site : bandeau d'annonce, TopNav, MiniCart (état du panier local à la démo)
// et drawer « Mon compte » (session simulée de l'AccountProvider).
import { useState } from 'react';
import { AccountDrawer } from '@/components/blocks/AccountDrawer/AccountDrawer';
import { Banner } from '@/components/blocks/Banner/Banner';
import { MiniCart } from '@/components/blocks/MiniCart/MiniCart';
import { TopNav } from '@/components/blocks/TopNav/TopNav';
import type { Category } from '@/lib/api';
import { useAccount } from './AccountProvider';
import { useCart } from './CartProvider';

export interface SiteHeaderProps {
  categories: Category[];
  announcement?: string;
  activeCategory?: string;
  current?: 'home';
  homeHref: string;
  cartHref: string;
  accountHref: string;
  collectionHref: string;
  checkoutHref: string;
}

export function SiteHeader({ categories, announcement, activeCategory, current, homeHref, cartHref, accountHref, collectionHref, checkoutHref }: SiteHeaderProps) {
  const { lines, open, restoreFocus, openCart, closeCart, closeForNavigation, setQuantity, removeLine } = useCart();
  const { ready, signedIn, profile, orders, stores, favoriteStoreId, signIn, signOut } = useAccount();
  const count = lines.reduce((n, l) => n + l.quantity, 0);

  const [accountOpen, setAccountOpen] = useState(false);
  // false quand le drawer se ferme parce qu'un lien a été suivi : le focus n'a pas de déclencheur à retrouver.
  const [accountRestoreFocus, setAccountRestoreFocus] = useState(true);
  const connected = ready && signedIn;

  return (
    <>
      {announcement ? <Banner>{announcement}</Banner> : null}
      <TopNav
        categories={categories}
        activeCategory={activeCategory}
        current={current}
        cartCount={count}
        cartExpanded={open}
        homeHref={homeHref}
        cartHref={cartHref}
        accountHref={accountHref}
        firstName={connected ? profile.firstName : undefined}
        accountExpanded={accountOpen}
        onCart={openCart}
        onAccount={() => setAccountOpen(true)}
      />
      <MiniCart
        open={open}
        items={lines}
        cartHref={cartHref}
        checkoutHref={checkoutHref}
        collectionHref={collectionHref}
        restoreFocus={restoreFocus}
        onNavigate={closeForNavigation}
        onClose={closeCart}
        onQuantityChange={setQuantity}
        onRemove={removeLine}
      />
      <AccountDrawer
        open={accountOpen}
        signedIn={connected}
        firstName={profile.firstName}
        lastName={profile.lastName}
        lastOrder={orders[0]}
        favoriteStore={stores.find((s) => s.id === favoriteStoreId) ?? null}
        restoreFocus={accountRestoreFocus}
        onClose={() => setAccountOpen(false)}
        onClosed={() => setAccountRestoreFocus(true)}
        onNavigate={() => {
          setAccountRestoreFocus(false);
          setAccountOpen(false);
        }}
        onSignIn={signIn}
        onSignOut={() => {
          signOut();
          setAccountOpen(false);
        }}
      />
    </>
  );
}
