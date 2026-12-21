'use client';

import { useCallback, useEffect, useRef, useState, type MouseEvent } from 'react';
import { AppLink } from '@/components/ui/AppLink/AppLink';
import { Button } from '@/components/ui/Button/Button';
import { Drawer } from '@/components/ui/Drawer/Drawer';
import { Icon, type IconName } from '@/components/ui/Icon/Icon';
import { MenuImage } from '@/components/blocks/MegaMenu/MenuImage';
import { cx } from '@/lib/cx';
import type { Category } from '@/mocks/types';
import styles from './MobileMenu.module.scss';

export interface MobileMenuProps {
  open: boolean;
  categories: Category[];
  /** Catégorie courante : sa ligne porte aria-current="page". */
  activeCategory?: string;
  /** Destination de l'entrée « compte » (la connexion en couche vient plus tard). */
  accountHref?: string;
  /** Prénom du client connecté : l'entrée devient « Bonjour {prénom} ». */
  firstName?: string;
  /** Rendu dans son conteneur (documentation), sans piège de focus. */
  static?: boolean;
  /** Ouvre le drawer « Mon compte » au lieu de suivre `accountHref` : le menu se ferme d'abord. */
  onAccount?: () => void;
  onClose: () => void;
  onNavigate?: (e: MouseEvent<HTMLElement>, target: { label: string; href?: string }) => void;
}

type Layer = { level: 1 } | { level: 2; cat: number } | { level: 3; cat: number; col: number };
interface NavState {
  layer: Layer;
  /** Sens de la dernière navigation ; `null` avant le premier déplacement (pas d'animation à l'ouverture). */
  dir: 'forward' | 'back' | null;
}

interface RowProps {
  label: string;
  /** Lien : sinon bouton qui change de couche. */
  href?: string;
  icon?: IconName;
  trailing: IconName;
  current?: boolean;
  rowRef?: (el: HTMLElement | null) => void;
  onClick: (e: MouseEvent<HTMLElement>) => void;
}

/** Ligne du menu : hauteur fixe de 69 px, séparateur bas, icône de catégorie en pastille facultative. */
function MenuRow({ label, href, icon, trailing, current, rowRef, onClick }: RowProps) {
  const content = (
    <>
      {icon ? (
        <span className={styles.bubble}>
          <Icon name={icon} size="md" />
        </span>
      ) : null}
      <span className={cx(styles.label, 'body-large')}>{label}</span>
      <Icon name={trailing} size="md" />
    </>
  );
  return (
    <li>
      {href ? (
        <AppLink href={href} className={styles.row} aria-current={current ? 'page' : undefined} onClick={onClick}>
          {content}
        </AppLink>
      ) : (
        <button
          ref={rowRef}
          type="button"
          className={styles.row}
          aria-current={current ? 'page' : undefined}
          onClick={onClick}
        >
          {content}
        </button>
      )}
    </li>
  );
}

const FIRST_LAYER: NavState = { layer: { level: 1 }, dir: null };

/** Navigation entre les couches : l'état vit dans MobileMenu (le bouton retour est dans la barre du Drawer). */
function useLayerNav(active: boolean) {
  const [nav, setNav] = useState<NavState>(FIRST_LAYER);
  const pendingFocus = useRef<string | null>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const rows = useRef(new Map<string, HTMLElement>());
  const { layer } = nav;

  function rowRef(key: string) {
    return (el: HTMLElement | null) => {
      if (el) rows.current.set(key, el);
      else rows.current.delete(key);
    };
  }

  // Le focus suit la navigation : titre de la couche en avançant, ligne d'origine en reculant.
  useEffect(() => {
    const target = pendingFocus.current;
    if (!target) return;
    pendingFocus.current = null;
    if (target === 'title') titleRef.current?.focus({ preventScroll: true });
    else rows.current.get(target)?.focus({ preventScroll: true });
  }, [nav]);

  const back = useCallback(() => {
    if (layer.level === 3) {
      pendingFocus.current = 'k' + layer.col;
      setNav({ layer: { level: 2, cat: layer.cat }, dir: 'back' });
    } else if (layer.level === 2) {
      pendingFocus.current = 'c' + layer.cat;
      setNav({ layer: { level: 1 }, dir: 'back' });
    }
  }, [layer]);

  // Échap remonte d'une couche ; à la couche 1, il reste au Drawer (fermeture).
  const level = layer.level;
  useEffect(() => {
    if (!active || level === 1) return;
    function onKey(e: KeyboardEvent) {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      e.stopPropagation();
      back();
    }
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [active, level, back]);

  function forward(next: Layer) {
    pendingFocus.current = 'title';
    setNav({ layer: next, dir: 'forward' });
  }

  const reset = useCallback(() => setNav(FIRST_LAYER), []);

  return { nav, back, forward, reset, rowRef, titleRef };
}

type LayerNav = ReturnType<typeof useLayerNav>;

interface LayersProps extends Omit<MobileMenuProps, 'open' | 'static' | 'onClose'> {
  layerNav: LayerNav;
  onLink: (e: MouseEvent<HTMLElement>, target: { label: string; href?: string }) => void;
}

/** Trois couches plein écran : catégories, colonnes, liens. */
function MenuLayers({ categories, activeCategory, accountHref = '/compte/', firstName, onAccount, layerNav, onLink }: LayersProps) {
  const { nav, forward, rowRef, titleRef } = layerNav;
  const { layer, dir } = nav;

  const slide = dir === 'forward' ? styles.fromRight : dir === 'back' ? styles.fromLeft : undefined;

  if (layer.level === 1) {
    return (
      <div className={styles.stage}>
        <div className={cx(styles.layer, slide)}>
          <nav aria-label="Catégories du menu">
            <ul className={styles.list}>
              {categories.map((c, i) => (
                <MenuRow
                  key={c.label}
                  label={c.label}
                  href={c.columns?.length ? undefined : c.href}
                  icon={c.icon}
                  trailing="chevron-right"
                  current={activeCategory === c.label}
                  rowRef={rowRef(`c${i}`)}
                  onClick={(e) => (c.columns?.length ? forward({ level: 2, cat: i }) : onLink(e, c))}
                />
              ))}
            </ul>
          </nav>
          {onAccount ? (
            <button type="button" className={cx(styles.account, 'av-on-inverse')} aria-haspopup="dialog" onClick={onAccount}>
              <span className={styles.accountText}>
                <span className="body-large">{firstName ? `Bonjour ${firstName}` : 'Se connecter ou créer un compte'}</span>
                <span className="body-small">Mon compte</span>
              </span>
              <Icon name="chevron-right" size="md" />
            </button>
          ) : (
            <AppLink href={accountHref} className={cx(styles.account, 'av-on-inverse')} onClick={(e) => onLink(e, { label: 'Mon compte', href: accountHref })}>
              <span className={styles.accountText}>
                <span className="body-large">{firstName ? `Bonjour ${firstName}` : 'Se connecter ou créer un compte'}</span>
                <span className="body-small">Mon compte</span>
              </span>
              <Icon name="chevron-right" size="md" />
            </AppLink>
          )}
        </div>
      </div>
    );
  }

  const cat = categories[layer.cat];
  const columns = cat.columns ?? [];

  if (layer.level === 2) {
    return (
      <div className={styles.stage}>
        <div className={cx(styles.layer, slide)}>
          <div className={styles.head}>
            <p className={cx(styles.crumb, 'body-small')}>
              Menu <span aria-hidden="true">›</span> {cat.label}
            </p>
            <h3 ref={titleRef} tabIndex={-1} className={cx(styles.title, 'h3')}>
              {cat.label}
            </h3>
          </div>
          <nav aria-label={cat.label}>
            <ul className={cx(styles.list, styles.listTop)}>
              <MenuRow label={`Voir tout ${cat.label}`} href={cat.href} trailing="arrow-right" onClick={(e) => onLink(e, cat)} />
              {columns.map((col, j) => (
                <MenuRow
                  key={col.label}
                  label={col.label}
                  trailing="chevron-right"
                  rowRef={rowRef(`k${j}`)}
                  onClick={() => forward({ level: 3, cat: layer.cat, col: j })}
                />
              ))}
            </ul>
          </nav>
          {cat.images?.length ? (
            <div className={styles.images}>
              {cat.images.map((img) => (
                <MenuImage key={img.title} item={img} onClick={(e) => onLink(e, { label: img.title, href: img.href })} />
              ))}
            </div>
          ) : null}
        </div>
      </div>
    );
  }

  const col = columns[layer.col];
  const image = cat.images?.[0];
  return (
    <div className={styles.stage}>
      <div className={cx(styles.layer, slide)}>
        <div className={styles.head}>
          <p className={cx(styles.crumb, 'body-small')}>
            {cat.label} <span aria-hidden="true">›</span> {col.label}
          </p>
          <h3 ref={titleRef} tabIndex={-1} className={cx(styles.title, 'h3')}>
            {col.label}
          </h3>
        </div>
        <nav aria-label={col.label}>
          <ul className={cx(styles.list, styles.listTop)}>
            {col.links.map((l) => (
              <MenuRow key={l.label} label={l.label} href={l.href} trailing="arrow-right" onClick={(e) => onLink(e, l)} />
            ))}
          </ul>
        </nav>
        <div className={styles.footer}>
          <Button type="secondary" href={col.href} fullWidth onClick={(e) => onLink(e, { label: col.label, href: col.href })}>
            {`Voir tout : ${col.label}`}
          </Button>
          {image ? <MenuImage item={image} onClick={(e) => onLink(e, { label: image.title, href: image.href })} /> : null}
        </div>
      </div>
    </div>
  );
}

/** Menu mobile : Drawer gauche plein écran avec trois couches (catégories, colonnes, liens). Un lien suivi ferme le menu. */
export function MobileMenu({ open, static: isStatic, onAccount, onClose, onNavigate, ...layers }: MobileMenuProps) {
  const [restoreFocus, setRestoreFocus] = useState(true);
  const layerNav = useLayerNav(open);
  const { layer } = layerNav.nav;
  const { reset } = layerNav;

  // Barre du haut des couches 2 et 3 : le retour prend la place du titre, « Fermer » reste à droite.
  const backLabel =
    layer.level === 2 ? 'Menu' : layer.level === 3 ? layers.categories[layer.cat]?.label : undefined;
  const headStart = backLabel ? (
    <button type="button" className={cx(styles.back, 'body-medium')} onClick={layerNav.back}>
      <Icon name="chevron-left" size="md" />
      <span>{backLabel}</span>
    </button>
  ) : undefined;

  // L'entrée « compte » ferme le menu sans rendre le focus : l'appelant place le focus avant d'ouvrir le drawer.
  function onAccountEntry() {
    setRestoreFocus(false);
    onClose();
    onAccount?.();
  }

  function onLink(e: MouseEvent<HTMLElement>, target: { label: string; href?: string }) {
    onNavigate?.(e, target);
    // La fermeture suit une navigation : le focus n'a pas de déclencheur à retrouver.
    setRestoreFocus(false);
    onClose();
  }

  return (
    <Drawer
      open={open}
      onClose={onClose}
      onClosed={() => {
        setRestoreFocus(true);
        reset();
      }}
      side="left"
      static={isStatic}
      title="Avion"
      headStart={headStart}
      closeLabel="Fermer le menu"
      restoreFocus={restoreFocus}
    >
      <MenuLayers {...layers} layerNav={layerNav} onAccount={onAccount ? onAccountEntry : undefined} onLink={onLink} />
    </Drawer>
  );
}
