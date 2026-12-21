import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, screen, userEvent, waitFor, within } from 'storybook/test';
import { accountData } from '@/mocks/account';
import { stores } from '@/mocks/stores';
import { AccountDrawer, type AccountDrawerProps } from './AccountDrawer';
import { AccountDrawerDemo } from './AccountDrawerDemo';

const profile = { firstName: 'Issam', lastName: 'Mzoughi' };
const connected = {
  signedIn: true,
  ...profile,
  lastOrder: accountData.orders[0],
  favoriteStore: stores[0],
} satisfies Partial<AccountDrawerProps>;

const meta = {
  title: 'Couches/AccountDrawer',
  component: AccountDrawer,
  tags: ['autodocs'],
  args: { open: true, static: true, onClose: () => {} },
  decorators: [
    (Story) => (
      <div style={{ position: 'relative', height: '760px' }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof AccountDrawer>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Déconnecté : bienvenue, trois avantages, « Se connecter » et « Créer un compte ». */
export const SignedOut: Story = {};

/** Connecté : dernière commande, magasin favori, accès rapide et « Se déconnecter ». */
export const SignedIn: Story = { args: connected };

/** Connecté sans commande ni magasin favori. */
export const SignedInEmpty: Story = { args: { signedIn: true, ...profile } };

const Harness = AccountDrawerDemo;

/** Clavier, déconnecté : focus sur le titre, Tab piégé, Échap ferme et rend le focus au déclencheur. */
export const KeyboardSignedOut: Story = {
  args: { static: false },
  render: (args) => <Harness {...args} />,
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole('button', { name: 'Mon compte' });
    await userEvent.click(trigger);
    const dialog = await screen.findByRole('dialog', { name: 'Mon compte' });
    const d = within(dialog);
    await waitFor(() => expect(d.getByRole('heading', { name: 'Connectez-vous pour tout retrouver' })).toHaveFocus());

    // Tab parcourt Se connecter, Créer un compte puis revient sur Fermer : le focus reste dans le panneau.
    await userEvent.tab();
    await expect(d.getByRole('button', { name: 'Se connecter' })).toHaveFocus();
    await userEvent.tab();
    await expect(d.getByRole('button', { name: 'Créer un compte' })).toHaveFocus();
    await userEvent.tab();
    await expect(d.getByRole('button', { name: 'Fermer' })).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect(d.getByRole('button', { name: 'Créer un compte' })).toHaveFocus();

    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await expect(trigger).toHaveFocus();
  },
};

/** Connexion dans le drawer : « Se connecter » affiche le formulaire, qui mène à l'état connecté. */
export const SignIn: Story = {
  args: { static: false, firstName: 'Issam', lastName: 'Mzoughi', lastOrder: accountData.orders[0], favoriteStore: stores[0] },
  render: (args) => <Harness {...args} />,
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Mon compte' }));
    const dialog = await screen.findByRole('dialog', { name: 'Mon compte' });
    const d = within(dialog);
    await userEvent.click(d.getByRole('button', { name: 'Se connecter' }));
    const email = await d.findByLabelText('Adresse e-mail');
    await waitFor(() => expect(email).toHaveFocus());
    await userEvent.type(email, 'issam@example.com');
    await userEvent.type(d.getByLabelText('Mot de passe'), 'motdepasse');
    await userEvent.click(d.getAllByRole('button', { name: 'Se connecter' })[0]);
    const titre = await d.findByRole('heading', { name: 'Bonjour Issam' }, { timeout: 3000 });
    await waitFor(() => expect(titre).toHaveFocus());
  },
};

/** Clavier, connecté : Tab piégé, un lien ferme le drawer, « Se déconnecter » déconnecte puis ferme. */
export const KeyboardSignedIn: Story = {
  args: { static: false, ...connected },
  render: (args) => <Harness {...args} />,
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole('button', { name: 'Mon compte' });
    await userEvent.click(trigger);
    const dialog = await screen.findByRole('dialog', { name: 'Mon compte' });
    const d = within(dialog);
    await waitFor(() => expect(d.getByRole('heading', { name: 'Bonjour Issam' })).toHaveFocus());
    await expect(d.getByText('Issam Mzoughi')).toBeVisible();
    await expect(d.getByRole('heading', { name: /Ma dernière commande effectuée le/ })).toBeVisible();
    await expect(d.getByRole('link', { name: 'Mon magasin' })).toBeVisible();

    // Shift+Tab depuis le premier élément boucle sur le dernier : « Se déconnecter ».
    await userEvent.tab({ shift: true });
    await userEvent.tab({ shift: true });
    await expect(d.getByRole('button', { name: 'Se déconnecter' })).toHaveFocus();
    await userEvent.tab();
    await expect(d.getByRole('button', { name: 'Fermer' })).toHaveFocus();

    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await expect(trigger).toHaveFocus();

    // Déconnexion : le drawer se ferme.
    await userEvent.click(trigger);
    const again = within(await screen.findByRole('dialog', { name: 'Mon compte' }));
    await userEvent.click(again.getByRole('button', { name: 'Se déconnecter' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  },
};
