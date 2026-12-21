'use client';

import { useEffect, useRef, useState, type FocusEvent, type MouseEvent } from 'react';
import { AppLink } from '@/components/ui/AppLink/AppLink';
import { Icon } from '@/components/ui/Icon/Icon';
import { cx } from '@/lib/cx';
import { useSafeId } from '@/lib/useSafeId';
import type { Category } from '@/mocks/types';
import { MenuImage } from './MenuImage';
import styles from './MegaMenu.module.scss';

/** Délai d'ouverture et de fermeture au survol (ms). */
const HOVER_DELAY = 120;

export interface MegaMenuProps {
  categories: Category[];
  /** Libellé de la catégorie courante (aria-current="page"). */
  activeCategory?: string;
  className?: string;
  onNavigate?: (e: MouseEvent<HTMLElement>, target: { label: string; href?: string }) => void;
}

/** Un panneau ouvert : `pinned` quand il a été ouvert au clic ou au clavier (le survol ne le ferme plus). */
type OpenState = { index: number; pinned: boolean } | null;

/**
 * Rangée de catégories avec méga-menu : chaque catégorie est un bouton (aria-expanded) qui ouvre un panneau
 * pleine largeur à 3 niveaux (catégorie, colonnes, liens) et ses images. Survol, clic, clavier ; Échap ferme.
 * Une catégorie sans colonnes reste un simple lien.
 */
export function MegaMenu({ categories, activeCategory, className, onNavigate }: MegaMenuProps) {
  const [open, setOpen] = useState<OpenState>(null);
  const triggers = useRef<Array<HTMLButtonElement | null>>([]);
  const root = useRef<HTMLElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const base = useSafeId('mm');
  const openIndex = open ? open.index : null;

  function clearTimer() {
    clearTimeout(timer.current);
  }

  useEffect(() => () => clearTimeout(timer.current), []);

  // Échap ferme le panneau ; le focus revient au déclencheur s'il était dans le menu.
  useEffect(() => {
    if (openIndex === null) return;
    function onKey(e: KeyboardEvent) {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      const inside = root.current?.contains(document.activeElement);
      setOpen(null);
      if (inside) triggers.current[openIndex as number]?.focus();
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [openIndex]);

  function hoverIn(i: number) {
    clearTimer();
    timer.current = setTimeout(() => setOpen((cur) => (cur && cur.index === i && cur.pinned ? cur : { index: i, pinned: false })), HOVER_DELAY);
  }

  function hoverOut() {
    clearTimer();
    timer.current = setTimeout(() => setOpen((cur) => (cur && cur.pinned ? cur : null)), HOVER_DELAY);
  }

  function toggle(i: number) {
    clearTimer();
    setOpen((cur) => (cur && cur.index === i && cur.pinned ? null : { index: i, pinned: true }));
  }

  function onBlur(e: FocusEvent<HTMLLIElement>, i: number) {
    const next = e.relatedTarget as Node | null;
    const item = e.currentTarget;
    const close = () => setOpen((cur) => (cur && cur.index === i ? null : cur));
    if (next) {
      if (!item.contains(next)) close();
      return;
    }
    // Le focus part sur <body> : on attend que le focus se stabilise, et on garde ouvert si le pointeur est dans l'élément (clic sur une zone non focalisable du panneau).
    setTimeout(() => {
      if (!item.contains(document.activeElement) && !item.matches(':hover')) close();
    }, 0);
  }

  function follow(e: MouseEvent<HTMLElement>, label: string, href: string) {
    setOpen(null);
    onNavigate?.(e, { label, href });
  }

  return (
    <nav ref={root} className={cx(styles.root, className)} aria-label="Catégories de la boutique">
      <ul className={cx(styles.list, 'av-container')}>
        {categories.map((c, i) => {
          const isOpen = openIndex === i;
          const current = activeCategory === c.label;
          const panelId = `${base}-${i}`;
          const cls = cx(styles.cat, 'body-medium', current && styles.isCurrent, isOpen && styles.isOpen);
          const icon = c.icon ? <Icon name={c.icon} size="sm" className={styles.catIcon} /> : null;
          if (!c.columns?.length) {
            return (
              <li key={c.label} className={styles.item}>
                <AppLink href={c.href} className={cls} aria-current={current ? 'page' : undefined} onClick={onNavigate ? (e) => onNavigate(e, c) : undefined}>
                  {icon}
                  {c.label}
                </AppLink>
              </li>
            );
          }
          return (
            <li
              key={c.label}
              className={styles.item}
              onMouseEnter={() => hoverIn(i)}
              onMouseLeave={hoverOut}
              onBlur={(e) => onBlur(e, i)}
            >
              <button
                ref={(el) => {
                  triggers.current[i] = el;
                }}
                type="button"
                className={cls}
                aria-expanded={isOpen}
                aria-controls={panelId}
                aria-current={current ? 'page' : undefined}
                onClick={() => toggle(i)}
              >
                {icon}
                <span>{c.label}</span>
                <Icon name="chevron-down" size="sm" className={styles.chevron} />
              </button>
              <div id={panelId} className={styles.panel} hidden={!isOpen}>
                <div className={cx(styles.inner, 'av-container')}>
                  <div className={styles.columns}>
                    {c.columns.map((col) => (
                      <div key={col.label} className={styles.column}>
                        <h3 className={cx(styles.colTitle, 'h4')}>{col.label}</h3>
                        <ul className={styles.links}>
                          {col.links.map((l) => (
                            <li key={l.label}>
                              <AppLink href={l.href} className={cx(styles.link, 'body-medium')} onClick={(e) => follow(e, l.label, l.href)}>
                                <span>{l.label}</span>
                                <Icon name="arrow-right" size="sm" className={styles.arrow} />
                              </AppLink>
                            </li>
                          ))}
                          <li>
                            <AppLink
                              href={col.href}
                              className={cx(styles.link, styles.all, 'body-medium')}
                              aria-label={`Tout voir : ${col.label}`}
                              onClick={(e) => follow(e, col.label, col.href)}
                            >
                              <span>Tout voir</span>
                              <Icon name="arrow-right" size="sm" />
                            </AppLink>
                          </li>
                        </ul>
                      </div>
                    ))}
                  </div>
                  {c.images?.length ? (
                    <div className={styles.images}>
                      {c.images.map((img) => (
                        <MenuImage key={img.title} item={img} className={styles.image} onClick={(e) => follow(e, img.title, img.href)} />
                      ))}
                    </div>
                  ) : null}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      {openIndex !== null ? <div className={styles.veil} onClick={() => setOpen(null)} aria-hidden="true" /> : null}
    </nav>
  );
}
