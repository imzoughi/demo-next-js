'use client';

import { useId, useLayoutEffect, useRef, useState } from 'react';
import { AppLink } from '@/components/ui/AppLink/AppLink';
import { Button } from '@/components/ui/Button/Button';
import { Drawer } from '@/components/ui/Drawer/Drawer';
import { Icon, type IconName } from '@/components/ui/Icon/Icon';
import { TextLink } from '@/components/ui/TextLink/TextLink';
import { cx } from '@/lib/cx';
import { formatPrice } from '@/lib/format';
import { getStoreStatus } from '@/lib/storeHours';
import type { Order, Store } from '@/mocks/types';
import { orderHref, routes } from '@/mocks/site';
import { AuthForm } from '../AuthForm/AuthForm';
import styles from './AccountDrawer.module.scss';

type AuthMode = 'login' | 'register';
type View = 'welcome' | AuthMode;

export interface AccountDrawerProps {
  open: boolean;
  /** Client connecté : bienvenue personnalisée, commande, magasin favori et accès rapide. */
  signedIn?: boolean;
  firstName?: string;
  lastName?: string;
  /** Commande la plus récente (orders[0]). */
  lastOrder?: Order;
  /** Magasin favori du client, s'il en a choisi un. */
  favoriteStore?: Store | null;
  /** Rend le focus au déclencheur à la fermeture (false quand la fermeture suit une navigation). */
  restoreFocus?: boolean;
  /** Rendu dans son conteneur (documentation), sans piège de focus. */
  static?: boolean;
  onClose: () => void;
  onClosed?: () => void;
  /** Un lien du drawer est suivi : l'appelant ferme la couche. */
  onNavigate?: () => void;
  /** Connexion simulée ; la promesse résolue affiche l'état connecté. */
  onSignIn?: (mode: AuthMode, values: Record<string, string | boolean>) => Promise<unknown> | void;
  onSignOut?: () => void;
}

const BENEFITS: { icon: IconName; title: string; text: string }[] = [
  { icon: 'package', title: 'Vos commandes', text: 'Suivez-les de la préparation à la livraison.' },
  { icon: 'map-pin', title: 'Votre magasin favori', text: 'Retrouvez ses horaires et s’il est ouvert.' },
  { icon: 'truck', title: 'Vos adresses', text: 'Livraison et facturation prêtes à l’emploi.' },
];

const QUICK: { icon: IconName; label: string; href: string }[] = [
  { icon: 'circle-user', label: 'Accueil', href: routes.account },
  { icon: 'package', label: 'Mes commandes', href: routes.accountOrders },
  { icon: 'lock', label: 'Mes informations', href: routes.accountInfo },
  { icon: 'map-pin', label: 'Mon magasin', href: routes.accountStore },
];

const STATUS: Record<Order['status'], { icon: IconName; step: number }> = {
  'En préparation': { icon: 'clock', step: 0 },
  Expédiée: { icon: 'truck', step: 1 },
  Livrée: { icon: 'circle-check', step: 2 },
};

function initials(firstName = '', lastName = ''): string {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Drawer « Mon compte » (droite, plein écran en mobile) : invitation à se connecter, ou résumé de l'espace client. */
export function AccountDrawer({
  open,
  signedIn = false,
  firstName = '',
  lastName = '',
  lastOrder,
  favoriteStore,
  restoreFocus,
  static: isStatic,
  onClose,
  onClosed,
  onNavigate,
  onSignIn,
  onSignOut,
}: AccountDrawerProps) {
  const uid = useId();
  const [view, setView] = useState<View>('welcome');
  const titleRef = useRef<HTMLHeadingElement>(null);
  const formRef = useRef<HTMLDivElement>(null);
  // Cible du focus après un changement de vue : 'title' (bienvenue) ou 'form' (premier champ).
  const pendingFocus = useRef<'title' | 'form' | null>(null);

  useLayoutEffect(() => {
    const target = pendingFocus.current;
    if (!target) return;
    pendingFocus.current = null;
    if (target === 'form') formRef.current?.querySelector<HTMLElement>('input')?.focus();
    else titleRef.current?.focus({ preventScroll: true });
  }, [view, signedIn]);

  function show(next: View) {
    pendingFocus.current = next === 'welcome' ? 'title' : 'form';
    setView(next);
  }

  async function handleAuth(mode: AuthMode, values: Record<string, string | boolean>) {
    await wait(600);
    pendingFocus.current = 'title';
    setView('welcome');
    await onSignIn?.(mode, values);
  }

  const status = favoriteStore ? getStoreStatus(favoriteStore.openingHours) : null;
  const step = lastOrder ? STATUS[lastOrder.status].step : 0;
  const form = !signedIn && view !== 'welcome';

  const footer = signedIn ? (
    <Button type="ghost" fullWidth onClick={onSignOut}>
      Se déconnecter
    </Button>
  ) : form ? (
    <div className={styles.footStack}>
      <Button type="ghost" fullWidth onClick={() => show('welcome')}>
        Retour
      </Button>
      <p className={cx(styles.note, 'body-small')}>Cette démo n’enregistre aucune donnée.</p>
    </div>
  ) : (
    <div className={styles.footStack}>
      <Button fullWidth onClick={() => show('login')}>
        Se connecter
      </Button>
      <Button type="secondary" fullWidth onClick={() => show('register')}>
        Créer un compte
      </Button>
      <p className={cx(styles.note, 'body-small')}>Cette démo n’enregistre aucune donnée.</p>
    </div>
  );

  return (
    <Drawer
      open={open}
      side="right"
      tone="inverse"
      title="Mon compte"
      static={isStatic}
      restoreFocus={restoreFocus}
      initialFocus={titleRef}
      footer={footer}
      className={styles.drawer}
      onClose={onClose}
      onClosed={() => {
        setView('welcome');
        onClosed?.();
      }}
    >
      <div className={styles.content}>
        <div className={cx(styles.welcome, 'av-on-inverse')}>
          <span className={styles.avatar} aria-hidden="true">
            {signedIn ? <span className="h4">{initials(firstName, lastName)}</span> : <Icon name="circle-user" size="lg" />}
          </span>
          <div className={styles.welcomeText}>
            <h3 ref={titleRef} tabIndex={-1} className={cx(styles.welcomeTitle, 'h3')}>
              {signedIn ? `Bonjour ${firstName}` : 'Connectez-vous pour tout retrouver'}
            </h3>
            {signedIn ? <p className="body-medium">{`${firstName} ${lastName}`.trim()}</p> : null}
          </div>
        </div>

        {signedIn ? (
          <div className={styles.sections}>
            <section aria-labelledby={`${uid}-order`}>
              <h4 id={`${uid}-order`} className={cx(styles.sectionTitle, 'h5')}>
                {lastOrder ? `Ma dernière commande effectuée le ${lastOrder.date}` : 'Ma dernière commande'}
              </h4>
              {lastOrder ? (
                <div className={styles.orderCard}>
                  <div className={styles.orderTop}>
                    <p className="body-medium">{`Commande N° ${lastOrder.number}`}</p>
                    <p className="price">{formatPrice(lastOrder.total)}</p>
                  </div>
                  <p className={cx(styles.orderStatus, 'body-medium')}>
                    <Icon name={STATUS[lastOrder.status].icon} size="md" />
                    <span>{lastOrder.status}</span>
                  </p>
                  <div className={styles.progress} aria-hidden="true">
                    {[0, 1, 2].map((i) => (
                      <span key={i} className={cx(styles.segment, i === step && styles.segmentCurrent)} />
                    ))}
                  </div>
                  <TextLink tone="brand" href={orderHref(lastOrder.number)} iconRight="chevron-right" onClick={onNavigate}>
                    Voir la commande
                  </TextLink>
                </div>
              ) : (
                <p className="body-medium">Vous n’avez pas encore passé de commande.</p>
              )}
            </section>

            <section aria-labelledby={`${uid}-store`}>
              <h4 id={`${uid}-store`} className={cx(styles.sectionTitle, 'h5')}>
                Mon magasin favori
              </h4>
              <AppLink href={routes.accountStore} className={styles.storeRow} onClick={onNavigate}>
                <span className={styles.bubble}>
                  <Icon name="map-pin" size="md" />
                </span>
                <span className={styles.storeText}>
                  <span className="h5">{favoriteStore ? favoriteStore.name : 'Choisir un magasin'}</span>
                  {favoriteStore && status ? (
                    <span className={cx(styles.storeStatus, status.open ? styles.open : styles.closed, 'body-small')}>
                      <Icon name={status.open ? 'check' : 'x'} size="sm" />
                      {status.open ? 'Ouvert' : 'Fermé'}
                    </span>
                  ) : null}
                </span>
                <Icon name="chevron-right" size="md" />
              </AppLink>
            </section>

            <nav aria-labelledby={`${uid}-quick`}>
              <h4 id={`${uid}-quick`} className={cx(styles.sectionTitle, 'h5')}>
                Accès rapide
              </h4>
              <ul className={styles.tiles}>
                {QUICK.map((q) => (
                  <li key={q.label}>
                    <AppLink href={q.href} className={cx(styles.tile, 'body-medium')} onClick={onNavigate}>
                      <Icon name={q.icon} size="md" />
                      <span>{q.label}</span>
                    </AppLink>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        ) : form ? (
          <div ref={formRef} className={styles.formWrap}>
            <AuthForm key={view} mode={view} onSubmit={handleAuth} />
          </div>
        ) : (
          <ul className={styles.benefits}>
            {BENEFITS.map((b) => (
              <li key={b.title} className={styles.benefit}>
                <span className={styles.bubble}>
                  <Icon name={b.icon} size="md" />
                </span>
                <div>
                  <h4 className="h5">{b.title}</h4>
                  <p className="body-medium">{b.text}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Drawer>
  );
}
