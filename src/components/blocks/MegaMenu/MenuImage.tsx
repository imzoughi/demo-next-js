import type { MouseEvent } from 'react';
import Image from 'next/image';
import { AppLink } from '@/components/ui/AppLink/AppLink';
import { Icon } from '@/components/ui/Icon/Icon';
import { cx } from '@/lib/cx';
import { withBase } from '@/lib/paths';
import type { CategoryImage } from '@/mocks/types';
import styles from './MenuImage.module.scss';

export interface MenuImageProps {
  item: CategoryImage;
  /** Largeur de l'image (le rendu mobile s'étire sur la largeur disponible). */
  className?: string;
  onClick?: (e: MouseEvent<HTMLElement>) => void;
}

/** Image mise en avant du méga-menu et du menu mobile : légende h5, texte avec flèche haut-droite, tout est un lien. */
export function MenuImage({ item, className, onClick }: MenuImageProps) {
  return (
    <AppLink href={item.href} className={cx(styles.root, className)} onClick={onClick}>
      <span className={styles.media}>
        {item.image ? (
          <Image className={styles.img} src={withBase(item.image)} alt={item.imageAlt ?? ''} fill sizes="280px" />
        ) : (
          <span className={cx(styles.placeholder, 'body-small')}>Image</span>
        )}
      </span>
      <span className={cx(styles.title, 'h5')}>{item.title}</span>
      <span className={cx(styles.caption, 'body-small')}>
        {item.caption}
        <Icon name="arrow-up-right" size="sm" />
      </span>
    </AppLink>
  );
}
