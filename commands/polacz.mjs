import Discord from 'discord.js';
const escapeMarkdown = Discord.Util.escapeMarkdown;
import { SlashCommandBuilder } from '@discordjs/builders';
import embeds from '../embeds.js';
import config from '../config.js';

const commandName = 'połącz';

export const data = new SlashCommandBuilder()
	.setName(commandName)
	.setDescription('Komenda do łączenia konta Discord z kontem MTA');


export async function execute(interaction) {
	const bot = interaction.client;
	const db = interaction.client.db.pool;
	const [alreadyConnected] = await db.query('SELECT mta_uid FROM discordCodes WHERE discord_id=?', [interaction.user.id]);
	if (alreadyConnected.length > 0) {
		const mtaData = await bot.db.getPlayerData(alreadyConnected[0].mta_uid);
		let embed = embeds.error(`${mtaData.login}, cóż ty wyrabiasz`, `Twoje konto Discord jest już połączone z kontem w MTA.`)
		.addField('UID', mtaData.UID.toString(), true)
		.addField('NICK', mtaData.login, true)
		.setImage('https://c.tenor.com/gEDHLD4k5wcAAAAC/banana.gif');
		return await interaction.reply({ embeds: [embed] });
	}

	const modal = new Discord.Modal()
		.setCustomId(commandName + '__modal')
		.setTitle('Łączenie kont');

	const row = new Discord.MessageActionRow().addComponents(
		new Discord.TextInputComponent()
			.setCustomId('code')
			.setLabel('Kod połączenia wygenerowany w MTA (/discord)')
			.setPlaceholder('Na przykład: x33zk420')
			.setMinLength(8)
			.setMaxLength(8)
			.setRequired(true)
			.setStyle('SHORT')

	)
	modal.addComponents(row);
	return await interaction.showModal(modal);
}
export async function executeAutocomplete(interaction) {
}
export async function executeAction(interaction) {
	const code = interaction.fields.getTextInputValue('code');
	const bot = interaction.client;
	const db = interaction.client.db.pool;
	const [res] = await db.query('SELECT * FROM discordCodes WHERE discord_id is null AND mta_uid is not null AND code=?', [code]);
	if (!res || res.length == 0) {
		const embed = embeds.error('Łączenie konta Discord z MTA', `Podany kod (\`${escapeMarkdown(code)}\`) nie istnieje.\nNa pewno kod został wcześniej wygenerowany w MTA komendą /discord?`);
		return interaction.reply({ embeds: [embed], ephemeral: true });
	}
	const data = await bot.db.getPlayerData(res[0].mta_uid);
	if (!data) {
		const embed = embeds.error('Łączenie konta Discord z MTA', `Podany kod zdaje się być prawidłowym, jednak nie można znaleźć w bazie konta o ID ${res[0].mta_uid}..\nSkontaktuj się z administracją serwera.`, config.colors.orange);
		return interaction.reply({ embeds: [embed], ephemeral: true });
	}
	const embed = embeds.success('Pomyślnie połączono', `Cześć, ${escapeMarkdown(data.login)}.`);
	await interaction.reply({ embeds: [embed] });
	await db.query('UPDATE discordCodes SET discord_id=?, discord_username=?, avatar=?, discordConnectionTime=now() WHERE code=?', [interaction.user.id, interaction.user.tag, interaction.user.avatarURL(), code]);
	bot.MTA.connection[config.MTAScriptName].onDiscordAccountConnected(interaction.user.id, interaction.user.tag, data.UID);
	bot.MTA.syncRoles(interaction.member);
}
