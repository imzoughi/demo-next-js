'use client';

import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { categories as defaultCategories } from '@/mocks/catalog';
import type { Category } from '@/mocks/types';
import { cx } from '@/lib/cx';
import { cartLabel } from '@/lib/format';
import { Badge } from '../../ui/Badge/Badge';
import { IconButton } from '../../ui/IconButton/IconButton';
import { Logo } from '../../ui/Logo/Logo';
import { MegaMenu } from '../MegaMenu/MegaMenu';
import { MobileMenu } from '../MobileMenu/MobileMenu';
import styles from './TopNav.module.scss';

export interface TopNavProps {
  categories?: Category[];
  /** Libellé de la catégorie courante. */
  activeCategory?: string;
  /** home : le logo porte aria-current="page". */
  current?: 'home';
  cartCount?: number;
  /** Ouvre le MiniCart au lieu de suivre le lien du panier. */
  cartExpanded?: boolean;
  sticky?: boolean;
  homeHref?: string;
  cartHref?: string;
  accountHref?: string;
  /** Prénom du client connecté (entrée « compte » du menu mobile). */
  firstName?: string;
  /** Le drawer « Mon compte » est ouvert (aria-expanded du bouton). */
  accountExpanded?: boolean;
  className?: string;
  onCart?: () => void;
  onSearch?: () => void;
  onAccount?: () => void;
  onNavigate?: (e: MouseEvent<HTMLElement>, target: { label: string; href?: string }) => void;
}

/** En-tête : recherche, logo centré, panier avec Badge, compte, rangée de catégories à méga-menu ; en mobile, le menu ouvre un Drawer à trois couches. */
export function TopNav({
  categories = defaultCategories,
  activeCategory,
  current,
  cartCount = 0,
  cartExpanded,
  sticky,
  homeHref = '/',
  cartHref = '/panier/',
  accountHref = '/compte/',
  firstName,
  accountExpanded,
  className,
  onCart,
  onSearch,
  onAccount,
  onNavigate,
}: TopNavProps) {
  const [menu, setMenu] = useState(false);
  const burger = useRef<HTMLSpanElement>(null);
  const accountAfterMenu = useRef(false);

  // Entrée « compte » du menu mobile : le menu se ferme, puis le focus rejoint le bouton du menu (le drawer le retrouvera
  // à sa fermeture) et le drawer s'ouvre.
  useEffect(() => {
    if (menu || !accountAfterMenu.current) return;
    accountAfterMenu.current = false;
    burger.current?.querySelector('button')?.focus({ preventScroll: true });
    onAccount?.();
  }, [menu, onAccount]);

  const search = <IconButton icon="search" label="Rechercher" onClick={onSearch} />;

  return (
    <header className={cx(styles.root, sticky && styles.sticky, className)}>
      <div className={cx(styles.bar, 'av-container')}>
        <div className={styles.start}>{search}</div>
        <div className={styles.logo}>
          <Logo href={homeHref} current={current === 'home'} onClick={onNavigate ? (e) => onNavigate(e, { label: 'Accueil', href: homeHref }) : undefined} />
        </div>
        <div className={styles.end}>
          <span className={styles.searchM}>{search}</span>
          <IconButton
            icon="shopping-cart"
            label={cartLabel(cartCount)}
            href={onCart ? undefined : cartHref}
            onClick={onCart}
            expanded={cartExpanded}
          >
            <Badge count={cartCount} />
          </IconButton>
          <span className={styles.account}>
            <IconButton
              icon="circle-user"
              label="Mon compte"
              href={onAccount ? undefined : accountHref}
              expanded={onAccount ? accountExpanded : undefined}
              onClick={onAccount}
            />
          </span>
          <span className={styles.menu} ref={burger}>
            <IconButton icon="menu" label="Ouvrir le menu" expanded={menu} onClick={() => setMenu(true)} />
          </span>
        </div>
      </div>
      <div className={styles.cats}>
        <MegaMenu categories={categories} activeCategory={activeCategory} onNavigate={onNavigate} />
      </div>
      <MobileMenu
        open={menu}
        categories={categories}
        activeCategory={activeCategory}
        accountHref={accountHref}
        firstName={firstName}
        onAccount={
          onAccount
            ? () => {
                accountAfterMenu.current = true;
              }
            : undefined
        }
        onClose={() => setMenu(false)}
        onNavigate={onNavigate}
      />
    </header>
  );
}
