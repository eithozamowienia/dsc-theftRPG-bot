const config = require('./config.js');
const env = config.environment;
const s = config.MTAScriptName;
const mtasa = require('./mtasa-the-proper-one.js');
module.exports = (bot) => {
	bot.MTA = {};
	const MTA = new mtasa(config[env].mta).resources;
	bot.MTA.connection = MTA;

	bot.MTA.test = async () => {
		const data = await MTA[s].test();
		if (!data) return false;
		if (data.error) return data;
		else return true;
	}


	bot.MTA.vehicleTuneNames = {
		"1000": ["Spoiler", "Pro"],
		"1001": ["Spoiler", "Win"],
		"1002": ["Spoiler", "Drag"],
		"1003": ["Spoiler", "Alpha"],
		"1004": ["Otwory wentylacyjne", "Champ Scoop"],
		"1005": ["Otwory wentylacyjne", "Fury Scoop"],
		"1006": ["Dach", "Roof Scoop"],
		"1007": ["Sideskirt", "Right Sideskirt"],
		"1008": ["Nitro", "x2"],
		"1009": ["Nitro", "x5"],
		"1010": ["Nitro", "x10"],
		"1011": ["Otwory wentylacyjne", "Race Scoop"],
		"1012": ["Otwory wentylacyjne", "Worx Scoop"],
		"1013": ["Lampy", "Round Fog"],
		"1014": ["Spoiler", "Champ"],
		"1015": ["Spoiler", "Race"],
		"1016": ["Spoiler", "Worx"],
		"1017": ["Sideskirt", "Left Sideskirt"],
		"1018": ["Wydech", "Upswept"],
		"1019": ["Wydech", "Twin"],
		"1020": ["Wydech", "Large"],
		"1021": ["Wydech", "Medium"],
		"1022": ["Wydech", "Small"],
		"1023": ["Spoiler", "Fury"],
		"1024": ["Lampy", "Square Fog"],
		"1025": ["Felgi", "Offroad"],
		"1026": ["Sideskirt", "Right Alien Sideskirt"],
		"1027": ["Sideskirt", "Left Alien Sideskirt"],
		"1028": ["Wydech", "Alien"],
		"1029": ["Wydech", "X-Flow"],
		"1030": ["Sideskirt", "Left X-Flow Sideskirt"],
		"1031": ["Sideskirt", "Right X-Flow Sideskirt"],
		"1032": ["Dach", "Alien Roof Vent"],
		"1033": ["Dach", "X-Flow Roof Vent"],
		"1034": ["Wydech", "Alien"],
		"1035": ["Dach", "X-Flow Roof Vent"],
		"1036": ["SideSkirt", "Right Alien Sideskirt"],
		"1037": ["Wydech", "X-Flow"],
		"1038": ["Dach", "Alien Roof Vent"],
		"1039": ["SideSkirt", "Left X-Flow Sideskirt"],
		"1040": ["SideSkirt", "Left Alien Sideskirt"],
		"1041": ["SideSkirt", "Right X-Flow Sideskirt"],
		"1042": ["SideSkirt", "Right Chrome Sideskirt"],
		"1043": ["Wydech", "Slamin"],
		"1044": ["Wydech", "Chrome"],
		"1045": ["Wydech", "X-Flow"],
		"1046": ["Wydech", "Alien"],
		"1047": ["SideSkirt", "Right Alien Sideskirt"],
		"1048": ["SideSkirt", "Right X-Flow Sideskirt"],
		"1049": ["Spoiler", "Alien"],
		"1050": ["Spoiler", "X-Flow"],
		"1051": ["SideSkirt", "Left Alien Sideskirt"],
		"1052": ["SideSkirt", "Left X-Flow Sideskirt"],
		"1053": ["Dach", "X-Flow"],
		"1054": ["Dach", "Alien"],
		"1055": ["Dach", "Alien"],
		"1056": ["Sideskirt", "Right Alien Sideskirt"],
		"1057": ["Sideskirt", "Right X-Flow Sideskirt"],
		"1058": ["Spoiler", "Alien"],
		"1059": ["Wydech", "X-Flow"],
		"1060": ["Spoiler", "X-Flow"],
		"1061": ["Dach", "X-Flow"],
		"1062": ["Sideskirt", "Left Alien Sideskirt"],
		"1063": ["Sideskirt", "Left X-Flow Sideskirt"],
		"1064": ["Wydech", "Alien"],
		"1065": ["Wydech", "Alien"],
		"1066": ["Wydech", "X-Flow"],
		"1067": ["Dach", "Alien"],
		"1068": ["Dach", "X-Flow"],
		"1069": ["Sideskirt", "Right Alien Sideskirt"],
		"1070": ["Sideskirt", "Right X-Flow Sideskirt"],
		"1071": ["Sideskirt", "Left Alien Sideskirt"],
		"1072": ["Sideskirt", "Left X-Flow Sideskirt"],
		"1073": ["Felgi", "Shadow"],
		"1074": ["Felgi", "Mega"],
		"1075": ["Felgi", "Rimshine"],
		"1076": ["Felgi", "Wires"],
		"1077": ["Felgi", "Classic"],
		"1078": ["Felgi", "Twist"],
		"1079": ["Felgi", "Cutter"],
		"1080": ["Felgi", "Switch"],
		"1081": ["Felgi", "Grove"],
		"1082": ["Felgi", "Import"],
		"1083": ["Felgi", "Dollar"],
		"1084": ["Felgi", "Trance"],
		"1085": ["Felgi", "Atomic"],
		"1086": ["Stereo", "Stereo"],
		"1087": ["Hydraulika", "Hydraulika"],
		"1088": ["Dach", "Alien"],
		"1089": ["Wydech", "X-Flow"],
		"1090": ["Sideskirt", "Right Alien Sideskirt"],
		"1091": ["Dach", "X-Flow"],
		"1092": ["Wydech", "Alien"],
		"1093": ["Sideskirt", "Right X-Flow Sideskirt"],
		"1094": ["Sideskirt", "Left Alien Sideskirt"],
		"1095": ["Sideskirt", "Right X-Flow Sideskirt"],
		"1096": ["Felgi", "Ahab"],
		"1097": ["Felgi", "Virtual"],
		"1098": ["Felgi", "Access"],
		"1099": ["Sideskirt", "Left Chrome Sideskirt"],
		"1100": ["Osłona przednia", "Chrome Grill"],
		"1101": ["Sideskirt", "Left `Chrome Flames` Sideskirt"],
		"1102": ["Sideskirt", "Left `Chrome Strip` Sideskirt"],
		"1103": ["Dach", "Covertible"],
		"1104": ["Wydech", "Chrome"],
		"1105": ["Wydech", "Slamin"],
		"1106": ["Sideskirt", "Right `Chrome Arches`"],
		"1107": ["Sideskirt", "Left `Chrome Strip` Sideskirt"],
		"1108": ["Sideskirt", "Right `Chrome Strip` Sideskirt"],
		"1109": ["Osłona tylnia", "Chrome"],
		"1110": ["Osłona tylnia", "Slamin"],
		"1111": ["Front Sign?", "Little Sign?"],
		"1112": ["Front Sign?", "Little Sign?"],
		"1113": ["Wydech", "Chrome"],
		"1114": ["Wydech", "Slamin"],
		"1115": ["Osłona przednia", "Chrome"],
		"1116": ["Osłona przednia", "Slamin"],
		"1117": ["Przedni zderzak", "Chrome"],
		"1118": ["Sideskirt", "Right `Chrome Trim` Sideskirt"],
		"1119": ["Sideskirt", "Right `Wheelcovers` Sideskirt"],
		"1120": ["Sideskirt", "Left `Chrome Trim` Sideskirt"],
		"1121": ["Sideskirt", "Left `Wheelcovers` Sideskirt"],
		"1122": ["Sideskirt", "Right `Chrome Flames` Sideskirt"],
		"1123": ["Bullbars", "Bullbar Chrome Bars"],
		"1124": ["Sideskirt", "Left `Chrome Arches` Sideskirt"],
		"1125": ["Bullbars", "Bullbar Chrome Lights"],
		"1126": ["Wydech", "Chrome Wydech"],
		"1127": ["Wydech", "Slamin Wydech"],
		"1128": ["Dach", "Vinyl Hardtop"],
		"1129": ["Wydech", "Chrome"],
		"1130": ["Dach", "Hardtop"],
		"1131": ["Dach", "Softtop"],
		"1132": ["Wydech", "Slamin"],
		"1133": ["Sideskirt", "Right `Chrome Strip` Sideskirt"],
		"1134": ["SideSkirt", "Right `Chrome Strip` Sideskirt"],
		"1135": ["Wydech", "Slamin"],
		"1136": ["Wydech", "Chrome"],
		"1137": ["Sideskirt", "Left `Chrome Strip` Sideskirt"],
		"1138": ["Spoiler", "Alien"],
		"1139": ["Spoiler", "X-Flow"],
		"1140": ["Tylni zderzak", "X-Flow"],
		"1141": ["Tylni zderzak", "Alien"],
		"1142": ["Maska", "Left Oval Maskas"],
		"1143": ["Maska", "Right Oval Maskas"],
		"1144": ["Maska", "Left Square Maskas"],
		"1145": ["Maska", "Right Square Maskas"],
		"1146": ["Spoiler", "X-Flow"],
		"1147": ["Spoiler", "Alien"],
		"1148": ["Tylni zderzak", "X-Flow"],
		"1149": ["Tylni zderzak", "Alien"],
		"1150": ["Tylni zderzak", "Alien"],
		"1151": ["Tylni zderzak", "X-Flow"],
		"1152": ["Przedni zderzak", "X-Flow"],
		"1153": ["Przedni zderzak", "Alien"],
		"1154": ["Tylni zderzak", "Alien"],
		"1155": ["Przedni zderzak", "Alien"],
		"1156": ["Tylni zderzak", "X-Flow"],
		"1157": ["Przedni zderzak", "X-Flow"],
		"1158": ["Spoiler", "X-Flow"],
		"1159": ["Tylni zderzak", "Alien"],
		"1160": ["Przedni zderzak", "Alien"],
		"1161": ["Tylni zderzak", "X-Flow"],
		"1162": ["Spoiler", "Alien"],
		"1163": ["Spoiler", "X-Flow"],
		"1164": ["Spoiler", "Alien"],
		"1165": ["Przedni zderzak", "X-Flow"],
		"1166": ["Przedni zderzak", "Alien"],
		"1167": ["Tylni zderzak", "X-Flow"],
		"1168": ["Tylni zderzak", "Alien"],
		"1169": ["Przedni zderzak", "Alien"],
		"1170": ["Przedni zderzak", "X-Flow"],
		"1171": ["Przedni zderzak", "Alien"],
		"1172": ["Przedni zderzak", "X-Flow"],
		"1173": ["Przedni zderzak", "X-Flow"],
		"1174": ["Przedni zderzak", "Chrome"],
		"1175": ["Tylni zderzak", "Slamin"],
		"1176": ["Przedni zderzak", "Chrome"],
		"1177": ["Tylni zderzak", "Slamin"],
		"1178": ["Tylni zderzak", "Slamin"],
		"1179": ["Przedni zderzak", "Chrome"],
		"1180": ["Tylni zderzak", "Chrome"],
		"1181": ["Przedni zderzak", "Slamin"],
		"1182": ["Przedni zderzak", "Chrome"],
		"1183": ["Tylni zderzak", "Slamin"],
		"1184": ["Tylni zderzak", "Chrome"],
		"1185": ["Przedni zderzak", "Slamin"],
		"1186": ["Tylni zderzak", "Slamin"],
		"1187": ["Tylni zderzak", "Chrome"],
		"1188": ["Przedni zderzak", "Slamin"],
		"1189": ["Przedni zderzak", "Chrome"],
		"1190": ["Przedni zderzak", "Slamin"],
		"1191": ["Przedni zderzak", "Chrome"],
		"1192": ["Tylni zderzak", "Chrome"]
	}


	
//	UID, ID, nick, ping, admin { level, desc }
	bot.MTA.getOnlinePlayersList = async() => {
		const players = await MTA[s].getPlayersOnlineList();
		if (!players || players.error) return false;
		const connectedaccounts = await bot.db.getConnectedAccounts();
		if (!connectedaccounts)  return players;
		const playersList =  players.map(player => {
			let data = player;
			const connected = connectedaccounts.find(account => account.mta_uid == player.UID);
			if (connected) data.discord_id = connected.discord_id;
			return data;
		});
		return playersList;
	}

	bot.MTA.removeSpecialRole = (member, specialRoleName = 'accountsConnected', reason = 'bot.MTA.removeSpecialRole();') => {
		if (!member || !specialRoleName) return false;
		const role = bot.getSpecialSetting(specialRoleName, 'role');
		if (role) {
			member.roles.remove(role, reason);
		} else {
			throw new Error(`bot.MTA.removeSpecialRole()', 'Nie znaleziono roli \`${specialRoleName}\`. Sprawdź ustawienia.`);
		}
	}
	bot.MTA.addSpecialRole = (member, specialRoleName = 'accountsConnected', reason = 'bot.MTA.addSpecialRole();') => {
		if (!member || !specialRoleName) return false;
		const role = bot.getSpecialSetting(specialRoleName, 'role');
		if (role) {
			member.roles.add(role, reason);
		} else {
			throw new Error(`bot.MTA.addSpecialRole()', 'Nie znaleziono roli \`${specialRoleName}\`. Sprawdź ustawienia.`);
		}
	}

	bot.MTA.syncRoles = async (discordMember, mtaUID) => {
		if (!discordMember && !mtaUID) {
			return {error: true, errorText: 'Nie podano żadnych danych.'};
		}
		if (!discordMember && mtaUID) {
			const userID = await bot.db.getDiscordIDFromMTAUid(mtaUID);
			if (!userID) return {error: true, errorText: 'Konto nie jest połączone.'};
			discordMember = await bot.guild.members.fetch(userID);
			if (!discordMember) return {error: true, errorText: 'Nie znaleziono konta Discord na serwerze.'}
		}
		if (discordMember && !mtaUID) {
			mtaUID = await bot.db.getMTAUIDFromDiscordID(discordMember.id);
			if (!mtaUID) {
				bot.MTA.removeSpecialRole(discordMember, 'accountsConnected', 'nie znaleziono połączonego konta w MTA');
			//	bot.MTA.removeSpecialRole(discordMember, 'premium', 'nie znaleziono połączonego konta w MTA');
				return {error: true, errorText: 'Konto nie jest połączone.'};
			}
			// zabranie wszystkich specjalnych ról na dsc
		}
		const mtaData = await bot.db.getPlayerData(mtaUID);
		if (!mtaData) {
			bot.MTA.removeSpecialRole(discordMember, 'accountsConnected', 'nie znaleziono połączonego konta w MTA');
		//	bot.MTA.removeSpecialRole(discordMember, 'premium', 'nie znaleziono połączonego konta w MTA');
			return {error: true, errorText: `Powiązanie istnieje, ale konto o UID ${mtaUID} zdaje się nie istnieć w bazie danych.`};
		}

		bot.MTA.addSpecialRole(discordMember, 'accountsConnected', 'znaleziono połączone konto w bot.MTA.syncRoles()');
	/*	if (mtaData.premiumActive) {
			bot.MTA.addSpecialRole(discordMember, 'premium', 'wykryto premium w bot.MTA.syncRoles()');
		} else {
			bot.MTA.removeSpecialRole(discordMember, 'premium', 'nie wykryto premium w bot.MTA.syncRoles()');
		}*/
		

		let avatar = discordMember.user.avatarURL({ extension: 'png', forceStatic: true, size: 512 });
		avatar = avatar.replace(/\.(\w+)\?/g, '.png?');
		await bot.db.updateAvatar(discordMember.id, avatar);
		return true;
	}

	bot.MTA.getVehicleOnlineData = async (vehicleID, vehicleModel) => {
		if (!vehicleID) return false;
		let modelData = MTA[s].getVehicleInfoFromModel(vehicleModel);
		let location = MTA[s].getVehicleLocation(vehicleID);

		modelData = await modelData; // zeby nie robilo synchronicznie tylko rownolegle
		location = await location;
		if (!modelData || modelData.error) return false;
		return { modelData: modelData, location: location };
	}


	return {
		connection: MTA,
		test: bot.MTA.test,
		vehicleTuneNames: bot.MTA.vehicleTuneNames,
		getOnlinePlayersList: bot.MTA.getOnlinePlayersList,
		removeSpecialRole: bot.MTA.removeSpecialRole,
		addSpecialRole: bot.MTA.addSpecialRole,
		syncRoles: bot.MTA.syncRoles,
		getVehicleOnlineData: bot.MTA.getVehicleOnlineData
	};
}