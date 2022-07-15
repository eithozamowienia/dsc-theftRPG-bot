import { SlashCommandBuilder } from '@discordjs/builders';
import { dli, removeHex } from '../utils.js';
import embeds from '../embeds.js';

const commandName = 'online';

export const data = new SlashCommandBuilder()
	.setName(commandName)
	.setDescription('Lista graczy online');


export async function execute(interaction) {
	const bot = interaction.client;

	const onlinePlayersList = await bot.MTA.getOnlinePlayersList();
	if (!onlinePlayersList) {
		const embed = embeds.error('Brak danych', 'Nie znaleziono nikogo na serwerze.');
		return interaction.reply( { embeds: [embed] } );
	}

	const playersCount = onlinePlayersList.length;
	const players = onlinePlayersList.map(player => `${player.admin ? `[${player.admin.desc}] ` : ''}(*${player.ID}*) **${removeHex(player.nick)}**${player.discord_id ? ` (<@${player.discord_id}>)` : ''}`);
	const embed = embeds.success(`${playersCount} ${dli(playersCount, 'gracz', 'graczy', 'graczy')} online`, players.join('\n'));
	return interaction.reply({ embeds: [embed] });
}
