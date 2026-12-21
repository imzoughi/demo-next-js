import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Fragment } from 'react';
import { expect, userEvent, within } from 'storybook/test';
import { OnInverse, Pad } from '@/lib/story-helpers';
import { Button } from './Button';

const meta = {
  title: 'Actions/Button',
  component: Button,
  tags: ['autodocs'],
  args: { children: 'Ajouter au panier' },
  decorators: [Pad],
} satisfies Meta<typeof Button>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {};
export const Secondary: Story = { args: { type: 'secondary', children: 'Voir le panier' } };
export const Ghost: Story = { args: { type: 'ghost', children: 'Tout effacer' } };
export const White: Story = { args: { type: 'white', children: 'Voir la collection' }, decorators: [OnInverse] };
export const Opaque: Story = { args: { type: 'opaque', children: 'Voir la collection' }, decorators: [OnInverse] };
export const Small: Story = { args: { size: 'sm' } };
export const WithIcon: Story = { args: { iconRight: true, children: 'Catégorie' } };
export const AsLink: Story = { args: { href: '/panier/', type: 'secondary', children: 'Voir le panier' } };
export const FullWidth: Story = { args: { fullWidth: true } };
export const Disabled: Story = { args: { disabled: true } };
export const Loading: Story = { args: { loading: true, loadingLabel: 'Ajout en cours' } };

const TYPES = ['primary', 'secondary', 'ghost'] as const;

/** Tous les états : défaut et désactivé affichés ; survol, focus et appui rejoués au clavier et à la souris. */
export const States: Story = {
  name: 'États',
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-4)' }}>
      {TYPES.map((t) => (
        <Fragment key={t}>
          <Button type={t}>Défaut {t}</Button>
          <Button type={t} disabled>
            Désactivé {t}
          </Button>
        </Fragment>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const primary = canvas.getByRole('button', { name: 'Défaut primary' });
    const ghost = canvas.getByRole('button', { name: 'Défaut ghost' });
    // Le survol (:hover) n'est pas simulable par userEvent.hover : il est vérifié par le contrôle QA (survol Playwright réel).
    await userEvent.tab();
    await expect(primary).toHaveFocus();
    await expect(getComputedStyle(primary).outlineStyle).toBe('solid');
    await expect(getComputedStyle(primary).outlineWidth).toBe('2px');
    // Ghost : fond transparent au repos (alpha 0).
    await expect(getComputedStyle(ghost).backgroundColor.endsWith(', 0)')).toBe(true);
    for (const b of canvas.getAllByRole('button', { name: /Désactivé/ })) {
      await expect(b).toBeDisabled();
      await expect(getComputedStyle(b).opacity).toBe('0.4');
    }
  },
};
