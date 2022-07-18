const fs = require('fs');
const config = require('./config.js');
const env = config.environment;
const { dli, emojisToOldStyleText } = require('./utils.js');
const Discord = require('discord.js');
const bot = new Discord.Client({
    intents: [Discord.Intents.FLAGS.GUILDS, Discord.Intents.FLAGS.GUILD_MESSAGES, Discord.Intents.FLAGS.GUILD_MEMBERS],
	ws: {
		properties: {
			$browser: 'Discord iOS'
		}
	}
});
const embeds = require('./embeds.js');
let traditionalCommands;
const database = require('./database.js')(bot);
const MTA = require('./MTA.js')(bot);

process.on('uncaughtException', function(err) {
    console.log(err);
	const embed = embeds.jsError('uncaughtException', err, true);
	bot.guildData.channels.logs.send({ embeds: [embed] })
	.catch(error => console.log('no teraz to się zjebało na amen', error));
});

bot.sendCommandsToDiscord = async () => {
	const commands_forAPI = [];
	const commands_fileNames = [];
	bot.commands = new Discord.Collection();

	const commandFiles = fs.readdirSync('./commands').filter(file => (file.endsWith('.js') || file.endsWith('.mjs')) && !file.startsWith('_'));
	for (const file of commandFiles) {
		delete require.cache[require.resolve(`./commands/${file}`)];
		let commandFile;
		if (file.endsWith('.js')) {
			commandFile = require(`./commands/${file}`); 
		} else if (file.endsWith('.mjs')) {
			commandFile = await import(`./commands/${file}?time=${Date.now()}`);
		}
		const data = commandFile?.data;
		if (!data) continue; // pusty lub nieprawidlowy plik komend
		bot.commands.set(commandFile.data.name, commandFile);
		commands_forAPI.push(data.toJSON());
		console.log(`✔ załadowano plik komend: ${file}`);
		commands_fileNames.push(file);
	}
	await bot.guild?.commands.set(commands_forAPI);
	return commands_fileNames;
}

bot.loadTraditionalCommands = () => {
	if (traditionalCommands !== undefined) 
		bot.removeListener('messageCreate', traditionalCommands);
	delete require.cache[require.resolve('./commands/_traditional.js')];
	traditionalCommands = require('./commands/_traditional.js');
	bot.on('messageCreate', traditionalCommands);
	console.log('✔ załadowano plik komend tradycyjnych: _traditional.js');
}

bot.updateActivity = async () => {
	const membersCount = bot.guild.memberCount || 0;
	const registeredAccountsCount = await database.getRegisteredAccountsCount();
	bot.user.setActivity(`${membersCount} ${dli(membersCount, 'osobę', 'osoby', 'osób')} | ${registeredAccountsCount} zarejestrowanych graczy`, { type: 'WATCHING' });
}
bot.on('guildMemberAdd', bot.updateActivity);
bot.on('guildMemberRemove', bot.updateActivity);

const appendDescriptionToEmbed = (message, newDescription) => {
	const embed = message.embeds[0];
	embed.setDescription(`${embed.description} \n ${newDescription}`);
	message.edit({ embeds: [embed] });
}

bot.on('ready', async () => {
	console.log(bot);
	console.log(`${bot.user.username} uruchomił się!`);
	const guild = bot.guilds.cache.get(config[env].server);
	if (!guild) {
		console.log('nie znaleziono serwera');
		bot.user.setActivity('CRITICAL ERROR GUILD_MISSING', { type: 'WATCHING' });
		return false;
	}
	const guildData = {
		channels: {
			logs: guild.channels.cache.get(config[env].channels.logs),
		}
	}
	bot.guildData = guildData;
	bot.guild = guild;
	const startup = await bot.guildData.channels.logs.send({ embeds: [embeds.basic('STARTUP', 'Proces został uruchomiony.', config.colors.white)] });
	const DB = await database.test();
	if (DB !== true) {
		console.log('✖ Nie można połączyć się z MySQL');
		let desc = 'Nie można połączyć się z bazą danych.';
		if (DB.error) desc += `\n**Error:** ${DB.error}`;
		const embed = embeds.error('MySQL', desc);
		bot.guildData.channels.logs.send({ embeds: [embed]});
		bot.user.setActivity('CRITICAL ERROR DATABASE_ERROR', { type: 'WATCHING' });
		return false;
	}
	appendDescriptionToEmbed(startup, `✅ Połączono z MySQL.`);
	const mtaConnectionSuccess = await MTA.test();
	if (mtaConnectionSuccess !== true || mtaConnectionSuccess?.error) {
		console.log('✖ Nie można połączyć się z MTA');
		let desc = 'Nie można połączyć się z MTA.';
		if (mtaConnectionSuccess?.error) desc += `\n**Error:** ${mtaConnectionSuccess.errorType}`;
		const embed = embeds.error('MTA', desc);
		bot.guildData.channels.logs.send({ embeds: [embed]});
		bot.user.setActivity('CRITICAL ERROR MTA_ERROR', { type: 'WATCHING' });
		return false;
	}
	appendDescriptionToEmbed(startup, `✅ Połączono z MTA.`);
	bot.updateActivity();
	database.syncSpecialSettings();
	
	bot.sendCommandsToDiscord().then(commandsFileNames => {
		console.log('✔ Komendy załadowane.');
		const embed = embeds.commandsLoaded(commandsFileNames);
		bot.guildData.channels.logs.send({ embeds: [embed] });
	});
	bot.loadTraditionalCommands();
	await guild.fetch();
	bot.updateAllAvatars();
	updateVoiceChannel();
	setInterval(updateVoiceChannel, 60000*5);
	await bot.syncAllUsers();
	console.log('change this part'); // vstore po zobaczeniu tego stringa dopiero zamieni STARTING na RUNNING
});

bot.on('messageCreate', async message => {
	if (message.author.bot) return;
	const channelType = bot.getSpecialSetting(false, false, message.channel.id);
	if (!channelType) return false;
	if (channelType?.name == 'premiumChat') {
		// MTA outputChatBox: 256
		// Discord nick: 32
		// message: 15
		// 256-32-15 = 209 characters MAX
		const content = message.content.replaceAll('\n', ' ').substring(0, 200);
		const newContent = emojisToOldStyleText(Discord.Util.cleanContent(content, message.channel));
		if (newContent.length == 0) return false;
		MTA.connection[config.MTAScriptName].premiumChat(message.author.tag, newContent);
	}
});

bot.on('interactionCreate', async interaction => {
	if ( !(interaction.isCommand() || interaction.isContextMenu() || interaction.isButton() || interaction.isSelectMenu() || interaction.isAutocomplete() || interaction.isModalSubmit()) ) return;
	let commandName = interaction.commandName;
	if (interaction.isButton() || interaction.isSelectMenu() || interaction.isModalSubmit()) {
		commandName = interaction.customId.split('__')[0];
	}
	const command = bot.commands.get(commandName);
	if (!command) return;
	try {
		if (interaction.isButton() || interaction.isSelectMenu() || interaction.isModalSubmit()) {
			await command.executeAction(interaction);
		} else if (interaction.isAutocomplete()) {
			await command.executeAutocomplete(interaction);
		} else {
			await command.execute(interaction);
		}
	} catch (error) {
		console.error(error);
		const content = interaction.locale == 'pl' ? 'Wystąpił nieznany błąd podczas wykonywania tej komendy. Jeśli błąd się powtarza, zgłoś to do twórcy bota.' : 'An unknown error occurred while executing this command. If the bug persists, please report it to the bot developer.'
		return interaction.reply({ content: content, ephemeral: true });
	}
});

bot.getSpecialSetting = (name, type, id) => { // type: channel, role
	if (!bot.specialSettings) return false; // jesli jest puste
	if (id) {
		const specialSettingData = bot.specialSettings.find(setting => setting.id === id);
		return specialSettingData ? { name: specialSettingData.name, type: specialSettingData.type } : false;
	}
	const specialSettingData = bot.specialSettings.find(setting => setting.type === type && setting.name === name);
	if (!specialSettingData) return false;
	return type == 'channel' ? bot.guild.channels.cache.get(specialSettingData.id) : bot.guild.roles.cache.get(specialSettingData.id);
}

bot.updateAllAvatars = async () => {
	const connectedAccounts = await database.getConnectedAccounts();
	if (!connectedAccounts) return false;
	connectedAccounts.map( async account => {
		const member = await bot.guild.members.fetch(account.discord_id);
		if (!member) return false;
		const userAvatar = member.user.avatarURL();
		if (!userAvatar) return false;
		if (userAvatar == account.avatar) return false;
		let avatar = member.user.avatarURL({ extension: 'png', forceStatic: true, size: 512 });
		avatar = avatar.replace(/\.(\w+)\?/g, '.png?');
		database.updateAvatar(account.discord_id, avatar);
	});

/*	for (const account of connectedAccounts) {
		const user = bot.users.cache.get(account.discord_id);
		if (!user) continue;
		const userAvatar = user.avatarURL();
		if (userAvatar === account.avatar) continue;
		await database.updateAvatar(account.discord_id, userAvatar);
	}*/
}

bot.syncAllUsers = async () => {
	const guildMembers = await bot.guild.members.fetch();
	await Promise.all( guildMembers.map(async member => {
		if (member.user.bot) return false;
		await bot.MTA.syncRoles(member);
	}));
	return true;
}

bot.on('guildMemberUpdate', (oldMember, newMember) => {
	if (oldMember.user.bot) return false;
	bot.MTA.syncRoles(newMember);
});

bot.on('userUpdate', async (oldUser, newUser) => {
	if (oldUser.avatarURL() === newUser.avatarURL()) return;
	if (!newUser.avatarURL()) return;
	let avatar = newUser.avatarURL({ extension: 'png', forceStatic: true, size: 512 });
	avatar = avatar.replace(/\.(\w+)\?/g, '.png?');
	await database.updateAvatar(newUser.id, avatar);
});

async function updateVoiceChannel() {
	const channel = bot.getSpecialSetting('playersCount', 'channel');
	if (!channel) return false;
	const playersCount = await MTA.connection[config.MTAScriptName].getPlayersCount();
	if (!playersCount || playersCount.error) {
		console.log(playersCount);
		channel.setName(`🚷 no hejka`);
		return false;
	}
	channel.setName(`🔥 Gracze online: ${playersCount.num}/${playersCount.max}`);
}


bot.login(config.token);