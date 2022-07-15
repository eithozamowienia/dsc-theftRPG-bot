import Discord from 'discord.js';
const escapeMarkdown = Discord.Util.escapeMarkdown;
import { SlashCommandBuilder } from '@discordjs/builders';
import embeds from '../embeds.js';
import config from '../config.js';

const commandName = 'konto';

export const data = new SlashCommandBuilder()
	.setName(commandName)
	.setDescription('Informacje o koncie z MTA. Wybierz jedną z opcji, żeby znaleźć gracza: uid, nick, konto Discord.')
	.addUserOption(option => 
		option.setName('uzytkownik_z_discorda')
			.setDescription('Użytkownik z Discorda')
	)
	.addIntegerOption(option =>
		option.setName('uid')
			.setDescription('UID gracza z MTA')
	)
	.addStringOption(option =>
		option.setName('nick')	
			.setDescription('Nick gracza z MTA lub jego fragment.')
			.setAutocomplete(true)
	)


export async function execute(interaction) {
	const bot = interaction.client;
	const db = interaction.client.db;

	let discordMember = interaction.options.getUser('uzytkownik_z_discorda');
	let UID = interaction.options.getInteger('uid');
	const nick = interaction.options.getString('nick');

	if (!discordMember && !UID) {
		discordMember = interaction.member;
	}

	let data;
	if (UID) {
		data = await db.getPlayerData(UID);
		if (!data) {
			let embed = embeds.error('Nieznany gracz', `Nie znaleziono gracza o UID ${UID}.`);
			return await interaction.reply({ embeds: [embed] });
		}
		const userID = await db.getDiscordIDFromMTAUid(UID);
		discordMember = userID ? await interaction.guild.members.fetch(userID).catch(err => false) : false;
	} else if (nick) {
		UID = await db.getMTAUIDFromName(nick);
		if (!UID) {
			let embed = embeds.error('Brak wyników', `Nie znaleziono gracza o nicku podobnym do ${escapeMarkdown(nick)}.`);
			return await interaction.reply({ embeds: [embed] });
		}
		data = await db.getPlayerData(UID);
		const userID = await db.getDiscordIDFromMTAUid(UID);
		discordMember = userID ? await interaction.guild.members.fetch(userID).catch(err => false) : false;
	} else if (discordMember) {
		UID = await db.getMTAUIDFromDiscordID(discordMember.id);
		if (!UID) {
			const str = discordMember.id == interaction.member.id ? `Twoje konto nie jest połączone z kontem w MTA. 😦\nW MTA użyj komendy \`/discord\` - otrzymasz jednorazowy kod, który następnie należy wkleić tutaj, do komendy \`/połącz\`.` : `Konto użytkownika ${discordMember} nie jest połączone z MTA.`;
			let embed = embeds.error('Brak połączonego konta', str);
			return await interaction.reply({ embeds: [embed] });
		}
		data = await db.getPlayerData(UID);
	}
//	bot.MTA.connection[config.MTAScriptName].onDiscordAccountConnected(interaction.user.id, interaction.user.tag, data.UID);
	const MTA = bot.MTA.connection[config.MTAScriptName];
	let isPlayerOnline = await MTA.isPlayerOnline(UID);
	if (isPlayerOnline?.error) isPlayerOnline = false;
	if (isPlayerOnline) var playerLocation = await MTA.getPlayerLocation(UID);

	let currency = Intl.NumberFormat('pl-PL', {
		currencyDisplay: 'narrowSymbol',
		trailingZeroDisplay: 'stripIfInteger',
		minimumFractionDigits: 0,
	})

	const embed = new Discord.MessageEmbed()
		.setColor(config.colors.blue)
		.setAuthor({ name: `Dane gracza ${data.login} (${UID})`, iconURL: discordMember ? discordMember.user.avatarURL() : '' })
		.addField('UID', UID.toString(), true)
		.addField('Discord', discordMember ? discordMember.toString() : 'nie połączono', true)
		.addField('ONLINE', isPlayerOnline ? '🟢 tak' : '🔴 nie', true);
	if (isPlayerOnline) {
		embed.addField('ID', isPlayerOnline.toString(), true);
		embed.addField('LOKALIZACJA', playerLocation || '- nieznana -', true);
	}
//	embed.addField('PREMIUM', data.premiumActive ? `⭐ do ${dayjs(data.premiumDate).format('DD.MM.YYYY')}` : '🔴 brak', true)
//	.addField('PUNKTY PREMIUM', mtaData.premiumPoints.toString(), true)
	embed.addField('PIENIĄDZE', `Przy sobie: $${currency.format(data.money)}\nW banku: $${currency.format(data.bankMoney)}`)
	.addField('REJESTRACJA', `<t:${data.accountCreationTime.getTime()/1000}:F>`)
	.addField('PRAWO JAZDY', data.licenses.length > 0 ? data.licenses.join(', ') : 'brak');
	if (data.admin) {
		embed.addField('RANGA ADMINISTRACYJNA', data.admin.desc);
		embed.setColor(config.colors.paleRed);
	}

	const labels = [
		{style: 'PRIMARY', emoji: '🚗'},
		{style: 'DANGER', emoji: '🚙'},
		{style: 'SUCCESS', emoji: '🏎️'}
	];
	const randomLabel = labels[Math.floor(Math.random() * labels.length)];
	const row = new Discord.MessageActionRow()
	.addComponents(
		new Discord.MessageButton()
			.setCustomId(commandName+'__vehicles'+UID)
			.setLabel('LISTA POJAZDÓW')
			.setStyle(randomLabel.style)
			.setEmoji(randomLabel.emoji)
	);
	
	interaction.reply({ embeds: [embed], components: [row] });
}

export async function executeAutocomplete(interaction) {
	const bot = interaction.client;
	let nick = interaction.options.getString('nick') || '';
	const forbidden = {
		'': true,
		'/': true,
		'.': true
	}
	if (forbidden[nick]) {
		return await interaction.respond([]);
	}
	nick = nick.replace(/[^\p{L}\p{N}\p{P}\p{Z}{\^\$}]/gu, '');
	const search = await bot.db.searchPlayersByName(nick);
	if (!search || search?.length == 0) {
		return await interaction.respond([]);
	}
	const data = search.map(elem => {
		const premium = elem.premiumActive ? '⭐ ': ''
		return { name: `${premium}[${elem.id}] ${elem.login}`, value: elem.login };
	});
	return await interaction.respond(data);
}

export async function executeAction(interaction) {
	let row = interaction.message.components[0];
	row.components[0].setDisabled(true);
	await interaction.update({ embeds: [interaction.message.embeds[0]], components: [row] });

	const bot = interaction.client;
	const db = interaction.client.db;
	const MTA = bot.MTA.connection[config.MTAScriptName];
	const UID = +interaction.customId.replace(commandName+'__vehicles', '');
	const vehiclesList = await db.getPlayerVehiclesList(UID);
	if (!vehiclesList) {
		const embed = embeds.error('Brak pojazdów',  'Wskazany gracz nie ma żadnego pojazdu.', config.colors.yellow);
		return interaction.followUp({ embeds: [embed] });
	}
	const detailedVehiclesList = await Promise.all(
		vehiclesList.map(async elem => {
			let vehicleInfo = await MTA.getVehicleInfoFromModel(elem.model);
			const vehicleName = vehicleInfo.error ? elem.model : vehicleInfo.name;
			const vehicleType = vehicleInfo.error ? 'Automobile' : vehicleInfo.type;
			const emojis = {
				Automobile: '🚗',
				BMX: '🚲',
				Bike: '🏍️',
				Plane: '✈️',
				Helicopter: '🚁',
				Boat: '⛵',
				Train: '🚆'
			}
			return `${emojis[vehicleType]} [${elem.id}] ${vehicleName} ${elem.engine.toFixed(1)}`;
		})
	);
	const embed = embeds.success('Pojazdy gracza', detailedVehiclesList.join('\n'), config.colors.white);
	return interaction.followUp({ embeds: [embed] });
}
