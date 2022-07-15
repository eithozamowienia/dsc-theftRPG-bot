import { SlashCommandBuilder } from '@discordjs/builders';
import embeds from '../embeds.js';

const commandName = 'pojazd';

export const data = new SlashCommandBuilder()
	.setName(commandName)
	.setDescription('Informacje o pojeździe o danym ID.')
	.addIntegerOption(option =>
		option.setName('id')
			.setDescription('ID pojazdu')
			.setMinValue(1)
			.setRequired(true)
	);


export async function execute(interaction) {
	const bot = interaction.client;
	const MTA = interaction.client.MTA;
	let ID = interaction.options.getInteger('id');

	const vehicle = await bot.db.getVehicleInfo(ID);
	if (!vehicle) {
		let embed = embeds.error('Nieznany pojazd', `Nie znaleziono pojazdu o ID ${ID}.`);
		return await interaction.reply({ embeds: [embed] });
	}
	const onlineData = await MTA.getVehicleOnlineData(ID, vehicle.model);
	const embed = embeds.vehicleInfo(vehicle, onlineData);
	return await interaction.reply({ embeds: [embed] });
}