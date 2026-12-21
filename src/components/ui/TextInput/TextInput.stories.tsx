import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { OnInverse } from '@/lib/story-helpers';
import { TextInput } from './TextInput';

const meta = {
  title: 'Formulaires/TextInput',
  component: TextInput,
  tags: ['autodocs'],
  args: { label: 'Adresse e-mail', type: 'email', autoComplete: 'email', placeholder: 'vous@exemple.fr' },
  decorators: [
    (Story) => (
      <div style={{ padding: 'var(--space-5)', maxWidth: 'var(--size-content-form)' }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof TextInput>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Filled: Story = { args: { defaultValue: 'marie@exemple.fr' } };
export const WithHint: Story = { args: { label: 'Mot de passe', type: 'password', hint: '8 caractères minimum.', placeholder: undefined } };
export const Optional: Story = { args: { label: 'Complément d’adresse', type: 'text', optional: true, placeholder: undefined } };
export const Error: Story = { args: { defaultValue: 'marie@', error: 'Adresse e-mail invalide' } };
export const Success: Story = { args: { defaultValue: 'marie@exemple.fr', success: 'Merci, vous êtes inscrit' } };
export const Disabled: Story = { args: { disabled: true } };
export const HiddenLabel: Story = { args: { hideLabel: true } };
export const Opaque: Story = { args: { variant: 'opaque' }, decorators: [OnInverse] };
export const OpaqueError: Story = { args: { variant: 'opaque', error: 'Adresse e-mail invalide' }, decorators: [OnInverse] };

/** Tous les états : défaut, erreur, désactivé affichés ; survol et focus rejoués. */
export const States: Story = {
  name: 'États',
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--space-5)' }}>
      <TextInput label="Défaut" placeholder="vous@exemple.fr" />
      <TextInput label="Erreur" defaultValue="marie@" error="Adresse e-mail invalide" />
      <TextInput label="Désactivé" disabled defaultValue="marie@exemple.fr" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByLabelText('Défaut');
    // Le survol (:hover) est vérifié par le contrôle QA (survol Playwright réel), pas par userEvent.hover.
    await userEvent.tab();
    await expect(field).toHaveFocus();
    await waitFor(() => expect(getComputedStyle(field).outlineWidth).toBe('2px'));
    const bad = canvas.getByLabelText('Erreur');
    await expect(bad).toHaveAttribute('aria-invalid', 'true');
    await waitFor(() => expect(canvas.getByText('Adresse e-mail invalide')).toBeVisible());
    await expect(canvas.getByLabelText('Désactivé')).toBeDisabled();
  },
};
