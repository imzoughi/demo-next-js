import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { categories } from '@/mocks/catalog';
import { MegaMenu } from './MegaMenu';

const meta = {
  title: 'Navigation/MegaMenu',
  component: MegaMenu,
  tags: ['autodocs'],
  args: { categories },
  decorators: [
    (Story) => (
      // La rangée de catégories est faite pour 768 px et plus : en dessous, elle défile dans la story au lieu de déborder de la page.
      <div style={{ minHeight: '480px', overflowX: 'auto', overflowY: 'visible' }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof MegaMenu>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Rangée de catégories au repos : icône de catégorie à gauche, chevron bas à droite. */
export const Default: Story = {};

/** Page courante : texte foncé et trait de 2 px (brand-primary) sous la catégorie. */
export const ActiveCategory: Story = { args: { activeCategory: 'Céramiques' } };

/** Clic : le panneau s'ouvre (colonnes, liens, images dès 1280 px), la catégorie passe en état « ouvert ». */
export const Open: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = await canvas.findByRole('button', { name: 'Tables' });
    await userEvent.click(trigger);
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    // Le panneau démarre en opacité 0 (animation panel-in) : on attend qu'il soit visible.
    await waitFor(() => expect(canvas.getByRole('heading', { name: 'Tables basses' })).toBeVisible());
    await waitFor(() => expect(canvas.getByRole('link', { name: 'Chêne massif' })).toBeVisible());
  },
};

/** Clavier : Entrée ouvre, Tab entre dans le panneau, Échap ferme et rend le focus au déclencheur ; un seul panneau à la fois. */
export const Keyboard: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const tables = await canvas.findByRole('button', { name: 'Tables' });
    tables.focus();
    await userEvent.keyboard('{Enter}');
    await expect(tables).toHaveAttribute('aria-expanded', 'true');

    await userEvent.tab();
    await expect(canvas.getByRole('link', { name: 'Chêne massif' })).toHaveFocus();

    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(tables).toHaveAttribute('aria-expanded', 'false'));
    await expect(tables).toHaveFocus();

    // Un seul panneau ouvert à la fois : ouvrir « Chaises » ferme « Tables ».
    const chairs = canvas.getByRole('button', { name: 'Chaises' });
    await userEvent.click(tables);
    await userEvent.click(chairs);
    await expect(chairs).toHaveAttribute('aria-expanded', 'true');
    await expect(tables).toHaveAttribute('aria-expanded', 'false');
  },
};

/** Survol : ouverture après un court délai (120 ms), sans clic. */
export const Hover: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = await canvas.findByRole('button', { name: 'Vaisselle' });
    await userEvent.hover(trigger);
    await waitFor(() => expect(trigger).toHaveAttribute('aria-expanded', 'true'));
  },
};
