const config = require('./config.js');
const colors = config.colors;
const Discord = require('discord.js');
const { formatTime, rgbToHex, removeHex } = require('./utils.js');
const { inspect } = require('util');

let embeds = {};
embeds.basic = (title, content, color, authorimage) => {
	let embed = new Discord.MessageEmbed()
		.setColor(color || colors.blue)
		.setDescription(content)
	if (authorimage)
		embed.setAuthor({ name: title, iconURL: authorimage });
	else
		embed.setTitle(title);
	return embed;
}

embeds.error = (title, content, color) => {
	let embed = new Discord.MessageEmbed()
		.setColor(color || colors.red)
		.setAuthor({ name: title, iconURL: config.embedImages.error })
		.setDescription(content);
	return embed;
}

embeds.success = (title, content, color) => {
	let embed = new Discord.MessageEmbed()
		.setColor(color || colors.green)
		.setAuthor({ name: title, iconURL: config.embedImages.success })
		.setDescription(content);
	return embed;
}

embeds.question = (title, content, color, icon = 'orange') => {
	let embed = new Discord.MessageEmbed()
		.setColor(color || colors.yellow)
		.setAuthor({ name: title, iconURL: icon == 'orange' ? config.embedImages.questionOrange : config.embedImages.questionBlue })
		.setDescription(content);
	return embed;
}

embeds.noPermissions = (command, args) => {
	let embed = new Discord.MessageEmbed()
		.setColor(colors.red)
		.setAuthor({ name: 'Brak uprawnień', iconURL: config.embedImages.error })
		.setDescription(`Nie posiadasz uprawnień do wykonania komendy \`${command}${args ? ' ' + args : ''}\`.`)
		.setTimestamp()
	return embed;
}

embeds.syntaxError = (command, ...usage) => {
	const usageArr = usage.map(elem => `${config.prefix}${command} \`${elem}\``);
	let embed = new Discord.MessageEmbed()
		.setColor(colors.red)
		.setAuthor({ name: 'Błąd składni', iconURL: config.embedImages.error })
		.setDescription(`Składnia komendy: \n${usageArr.join('\n')}`)
		.setTimestamp();
	return embed;
}

embeds.commandsLoaded = (commands) => {
	let embed = embeds.success('Slash commands', 'Załadowano pliki komend.');
	if (commands.length > 0)
		embed.setDescription(commands.join('\n'));
	else
		embed.setDescription('Brak komend.');
	return embed;
}

embeds.jsError = (title = 'error', error, full) => {
	if (full) { // nie pokazujemy całego błędu zwykłemu użytkownikowi
		error = inspect(error);
		if (error.length > 3700)
			error = error.substr(0, 3700) + '...\n\n...wiadomość przekroczyła maksymalną ilość znaków i została ucięta...'
	}
	let embed = new Discord.MessageEmbed()
		.setAuthor({ name: title, iconURL: config.embedImages.error })
		.setTitle('Error')
		.setColor(colors.paleRed)
		.setDescription(`${Discord.Formatters.codeBlock('js', error)}${!full ? '\nFull error was sent to Support server.' : ''}`)
		.setTimestamp()
	return embed;
}

embeds.vehicleInfo = (vehicle, onlineData) => {
	let embed = new Discord.MessageEmbed()
		.setTitle(onlineData ? `${onlineData.modelData.name} (${vehicle.id})` : `Dane pojazdu ${vehicle.id}`)
		.setColor(rgbToHex(...vehicle.color[0]))
		.addField('» Silnik', vehicle.engine.toString(), true)
		.addField('» Bak', `${vehicle.fuel}/${vehicle.tank}l`, true)
		.addField('» Przebieg', `${vehicle.mileage} km`, true)

		.addField('» Właściciel', `${vehicle.owner.nick} (${vehicle.owner.id})`, true)
		.addField('» Ostatni kierowca', removeHex(vehicle.lastDriver), true) // dodac usuwanie hex
		.addField('» Przechowalnia', vehicle.parking ? 'Tak' : 'Nie', true)

		.addField('» Rodzaj silnika', vehicle.engineType.toString(), true)
		.addField('» Cylindry', vehicle.cylinders.toString(), true)
		.addField('» Tablica rejestracyjna', vehicle.plateText, true);

	if (vehicle.firstModel) embed.setDescription('**Pierwszy model tego pojazdu!**');
	if (vehicle.tune.mechanical.length > 0) embed.addField('» Tuning mechaniczny', vehicle.tune.mechanical.join(', '), true);
	if (vehicle.tune.visual.length > 0) {
		const visualTune = vehicle.tune.visual
			.map(tune => tune[0] == tune[1] ? tune[0] : `${tune[0]}: ${tune[1]}`)
			.map(tune => '- '+tune)
			.join('\n');
		embed.addField('» Tuning wizualny', visualTune, true);
	}
	if (onlineData.location) embed.addField('» Lokalizacja', onlineData.location);
	embed.addField('» Data utworzenia', `<t:${vehicle.createDate.getTime()/1000}:F>`); // na koncu
	return embed;
}

embeds.ping = {};
embeds.ping.firstCall = async message => {
	if (!message) return false;
	return await message.reply({ embeds: [embeds.basic('Ping', ':clock3: Trwa sprawdzanie pingu...', colors.white, config.embedImages.hourGlass)] });
}

embeds.ping.result = (userMessage, botMessage) => {
	if (!userMessage || !botMessage) return false;
	const bot = userMessage.client;
	let embed = botMessage.embeds[0];
	embed.setColor(colors.blue);
	embed.setDescription('Pomyślnie sprawdzono ping');
	embed.addField(':desktop: Ty ➦ Discord ➦ Bot', botMessage.createdAt - userMessage.createdAt + ' ms', true);
	embed.addField(':gear: Bot ➦ Discord', Math.round(bot.ws.ping) + ' ms', true);
	embed.addField(':hourglass: Uptime', formatTime(Math.ceil(bot.uptime / 60000), true));
	const currentRAM = (process.memoryUsage().heapUsed / 1024 / 1024).toFixed(2);
	const totalRAM = 2048;
	embed.addField(':file_cabinet: RAM', `${currentRAM} MB`, true);
	return embed;
}

module.exports = embeds;