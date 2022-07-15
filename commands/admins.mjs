import { SlashCommandBuilder } from '@discordjs/builders';
import { groupBy } from '../utils.js';
import embeds from '../embeds.js';
import config from '../config.js';

const commandName = 'admins';

export const data = new SlashCommandBuilder()
	.setName(commandName)
	.setDescription('Lista administracji offline i online.');


export async function execute(interaction) {
	const bot = interaction.client;
	const db = interaction.client.db;
	const MTA = bot.MTA.connection[config.MTAScriptName];

	const dbadmins = await db.getAdminsList();
	if (!dbadmins) {
		const embed = embeds.error('Brak danych', 'Nie znaleziono danych o administracji.');
		return interaction.reply( { embeds: [embed] } );
	}
	let mtalist = await MTA.getPlayersOnlineList();
	if (mtalist?.error) mtalist = false;
	let mtaadmins;
	if (mtalist) mtaadmins = mtalist.filter(player => player.admin);
//	console.log(mtaadmins);

	const levels = {
		1: 'Pomocnik',
		2: 'Moderator',
		3: 'Administrator',
		4: 'CEO',
		5: 'Zastępca zarządu',
		6: 'Zarząd'
	}

	const list = dbadmins.map( admin => {
		const isPlayerOnline = mtaadmins && mtaadmins.find( player => player.UID === admin.UID );
		const desc = levels[admin.level] || 'Nieznana ranga';
		return { nick: admin.login, desc: desc, level: admin.level, UID: admin.UID, ID: isPlayerOnline ? isPlayerOnline.ID : false, discord_id: admin.discord_id };
	});
	const grouped = groupBy(list, admin => admin.level);
	let desc = '';
	for (const [level, admins] of grouped) {
		desc += `**${levels[level]}**\n`;
		for (const admin of admins) {
			desc += `    *[${admin.UID}]* **${admin.nick}**${admin.discord_id ? ` (<@${admin.discord_id}>)` : ''}${admin.ID ? ` - online, ID: ${admin.ID}` : ''}\n`;
		}
		desc += '\n';
	}
	const embed = embeds.success('Administracja', desc);
	return interaction.reply({ embeds: [embed] });
/*
	Administrator:
		Ktos
		Jakisnick - online, ID: 10
	Moderator:
		...
*/

}
