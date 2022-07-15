import { SlashCommandBuilder } from '@discordjs/builders';
import embeds from '../embeds.js';

const commandName = 'ustawienia-specjalne';

export const data = new SlashCommandBuilder()
	.setName(commandName)
	.setDescription('Komenda przeznaczona dla administratorów.')
	.setDefaultPermission(false) // moze i deprecated ale tylko to dziala
	.addSubcommand(subcommand =>
		subcommand
			.setName('channel')
			.setDescription('Ustawia kanał tekstowy/głosowy jako kanał specjalny dla podanego typu.')
			.addChannelOption(option => 
				option.setName('kanał')
					.setDescription('Kanał tekstowy/głosowy')
					.setRequired(true)
			)
			.addStringOption(option =>
				option.setName('nazwa')
					.setDescription('identyfikator ustawienia')
					.setRequired(true)
					.addChoices(
						{ name: 'Kanał głosowy z liczbą graczy na serwerze', value: 'playersCount' },
						{ name: 'Kanał tekstowy dla połączonego czatu premium', value: 'premiumChat' },
					)
			)
	)
	.addSubcommand(subcommand =>
		subcommand
			.setName('role')
			.setDescription('Ustawia rolę jako specjalną dla podanego typu.')
			.addRoleOption(option => 
				option.setName('rola')
					.setDescription('Rola')
					.setRequired(true)
			)
			.addStringOption(option =>
				option.setName('nazwa')
					.setDescription('identyfikator ustawienia')
					.setRequired(true)
					.addChoices(
						{ name: 'Rola dla osób które połączyły swoje konto z Discordem', value: 'accountsConnected' },
					)
			)
	);

	

export async function execute(interaction) {
	const subcommand = interaction.options.getSubcommand();
	//setSpecialSetting(thingId, name, type)
	if (subcommand === 'channel') {
		var channel = interaction.options.getChannel('kanał');
		var nazwa = interaction.options.getString('nazwa');
		var update = await interaction.client.db.setSpecialSetting(channel.id, nazwa, 'channel');
	} else if (subcommand === 'role') {
		var role = interaction.options.getRole('rola');
		var nazwa = interaction.options.getString('nazwa');
		var update = await interaction.client.db.setSpecialSetting(role.id, nazwa, 'role');
	}

	if (!update) {
		const embed = embeds.error('Błąd', `Wystąpił błąd podczas ustawienia ${subcommand == 'channel' ? 'kanału' : 'roli'}`);
		return interaction.reply({ embeds: [embed] });
	}
	const embed = embeds.success('Ustawiono pomyślnie', `Ustawienie **${nazwa}** zostało zmienione na ${channel || role} (${channel ? channel.id : role.id})\nLiczba zmodyfikowanych rekordów: ${update}. (${update > 1 ? 'zaktualizowano' : 'dodano'})`);
	interaction.reply({ embeds: [embed] });
}
export async function executeAutocomplete(interaction) {
}
export async function executeAction(interaction) {
}
