import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, within } from 'storybook/test';
import { Pad } from '@/lib/story-helpers';
import { Checkbox } from './Checkbox';

const meta = {
  title: 'Formulaires/Checkbox',
  component: Checkbox,
  tags: ['autodocs'],
  args: { label: 'Céramiques' },
  decorators: [Pad],
} satisfies Meta<typeof Checkbox>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Checked: Story = { args: { defaultChecked: true } };
export const WithCount: Story = { args: { count: 24 } };
export const WithHint: Story = { args: { label: 'Recevoir la lettre d’information', hint: 'Facultatif. Désinscription en un clic.' } };
export const Disabled: Story = { args: { disabled: true } };
export const Error: Story = { args: { label: 'J’accepte les conditions', error: 'Ce champ est obligatoire' } };

/** Tous les états : non coché / coché × défaut et désactivé affichés ; survol, focus et coche rejoués. */
export const States: Story = {
  name: 'États',
  parameters: { controls: { disable: true } },
  render: () => (
    <div>
      <Checkbox label="Non coché" />
      <Checkbox label="Coché" defaultChecked />
      <Checkbox label="Non coché désactivé" disabled />
      <Checkbox label="Coché désactivé" disabled defaultChecked />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const box = canvas.getByLabelText('Non coché');
    const visual = box.nextElementSibling as HTMLElement;
    // Le survol (:hover) est vérifié par le contrôle QA (survol Playwright réel), pas par userEvent.hover.
    await userEvent.tab();
    await expect(box).toHaveFocus();
    await expect(getComputedStyle(visual).outlineWidth).toBe('2px');
    await userEvent.keyboard(' ');
    await expect(box).toBeChecked();
    await expect(canvas.getByLabelText('Non coché désactivé')).toBeDisabled();
    await expect(canvas.getByLabelText('Coché désactivé')).toBeChecked();
  },
};
