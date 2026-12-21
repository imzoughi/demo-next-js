import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, within } from 'storybook/test';
import { Pad } from '@/lib/story-helpers';
import { Radio } from './Radio';

const meta = {
  title: 'Formulaires/Radio',
  component: Radio,
  tags: ['autodocs'],
  args: { label: 'Livraison standard', name: 'livraison', value: 'standard' },
  decorators: [Pad],
} satisfies Meta<typeof Radio>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: 'Par défaut' };
export const Selected: Story = { name: 'Sélectionné', args: { defaultChecked: true, hint: 'Gratuite, 3 à 5 jours ouvrés' } };
export const Disabled: Story = { name: 'Désactivé', args: { disabled: true } };
export const ErrorState: Story = { name: 'Erreur', args: { error: 'Choisissez un mode de livraison' } };
/** Tous les états : non sélectionné / sélectionné × défaut et désactivé ; survol, focus et flèches rejoués. */
export const States: Story = {
  name: 'États',
  parameters: { controls: { disable: true } },
  render: () => (
    <div>
      <Radio name="etats" value="a" label="Non sélectionné" />
      <Radio name="etats" value="b" label="Sélectionné" defaultChecked />
      <Radio name="etats-off" value="c" label="Non sélectionné désactivé" disabled />
      <Radio name="etats-off" value="d" label="Sélectionné désactivé" disabled defaultChecked />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const radio = canvas.getByLabelText('Non sélectionné');
    // Le survol (:hover) est vérifié par le contrôle QA (survol Playwright réel), pas par userEvent.hover.
    await userEvent.tab();
    // Tab arrive sur le radio sélectionné du groupe ; les flèches changent la sélection.
    const selected = canvas.getByLabelText('Sélectionné');
    await expect(selected).toHaveFocus();
    await expect(getComputedStyle(selected.nextElementSibling as HTMLElement).outlineWidth).toBe('2px');
    await userEvent.keyboard('{ArrowUp}');
    await expect(radio).toBeChecked();
    await expect(canvas.getByLabelText('Non sélectionné désactivé')).toBeDisabled();
    await expect(canvas.getByLabelText('Sélectionné désactivé')).toBeChecked();
  },
};

export const Group: Story = {
  name: 'Groupe',
  render: () => (
    <fieldset style={{ border: 0, margin: 0, padding: 0 }}>
      <legend className="h5">Mode de livraison</legend>
      <Radio name="mode" value="standard" label="Livraison standard" hint="Gratuite, 3 à 5 jours ouvrés" defaultChecked />
      <Radio name="mode" value="express" label="Livraison express" hint="15 €, le lendemain" />
    </fieldset>
  ),
};
