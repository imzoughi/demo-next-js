import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { categories } from '@/mocks/catalog';
import { MobileMenu } from './MobileMenu';

const meta = {
  title: 'Couches/MobileMenu',
  component: MobileMenu,
  tags: ['autodocs'],
  args: { open: true, static: true, categories, onClose: () => {} },
  globals: { viewport: { value: 'mobile', isRotated: false } },
  decorators: [
    (Story) => (
      <div style={{ position: 'relative', height: '720px' }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof MobileMenu>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Couche 1 : six catégories (lignes de 69 px) et l'entrée sombre vers le compte. */
export const Layer1: Story = {};

/** Page courante : la ligne porte aria-current="page". */
export const ActiveCategory: Story = { args: { activeCategory: 'Chaises' } };

/** Client connecté : l'entrée sombre devient « Bonjour {prénom} ». */
export const SignedIn: Story = { args: { firstName: 'Camille' } };

/** Couche 2 : fil d'Ariane, titre, « Voir tout », une ligne par colonne, puis les images. */
export const Layer2: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(await canvas.findByRole('button', { name: 'Tables' }));
    await expect(await canvas.findByRole('heading', { name: 'Tables', level: 3 })).toHaveFocus();
  },
};

/** Couche 3 : liens de la colonne, bouton secondaire « Voir tout : … » et une image. */
export const Layer3: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(await canvas.findByRole('button', { name: 'Tables' }));
    await userEvent.click(await canvas.findByRole('button', { name: 'Tables basses' }));
    await expect(await canvas.findByRole('heading', { name: 'Tables basses' })).toHaveFocus();
    await expect(canvas.getByRole('link', { name: 'Voir tout : Tables basses' })).toBeVisible();
  },
};

/** Clavier : le focus suit les couches (titre en avançant, ligne d'origine en reculant) ; Échap remonte d'une couche. */
export const Keyboard: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const tables = await canvas.findByRole('button', { name: 'Tables' });
    tables.focus();
    await userEvent.keyboard('{Enter}');
    await expect(await canvas.findByRole('heading', { name: 'Tables', level: 3 })).toHaveFocus();

    const column = canvas.getByRole('button', { name: 'Tables à manger' });
    column.focus();
    await userEvent.keyboard('{Enter}');
    await expect(await canvas.findByRole('heading', { name: 'Tables à manger' })).toHaveFocus();

    // Échap : couche 3 -> 2, le focus revient sur la colonne d'origine.
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(canvas.getByRole('button', { name: 'Tables à manger' })).toHaveFocus());

    // Bouton retour : couche 2 -> 1, le focus revient sur la catégorie d'origine.
    await userEvent.click(canvas.getByRole('button', { name: 'Menu' }));
    await waitFor(() => expect(canvas.getByRole('button', { name: 'Tables' })).toHaveFocus());
  },
};
