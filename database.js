// tu modul ktory akceptuje "bot" i pozniej dodaje do niego funkcje w stylu bot.db.cośtam()
const config = require('./config.js');
const env = config.environment;
const mysql = require('mysql2/promise');
const { chunk } = require('./utils.js');
module.exports = (bot) => {
	bot.db = {};
	const pool = mysql.createPool({ host: config[env].db.host, port: config[env].db.port, user: config[env].db.user, password: config[env].db.password, database: config[env].db.database, namedPlaceholders: true });
	bot.db.pool = pool;

	bot.db.test = async () => {
		try {
			const [rows] = await pool.query('SELECT 1');
			if (rows && rows.length > 0) return true;
			return false;
		} catch (error) {
			return { error: error };
		}
	}
	
	bot.db.getSpecialSettings = async () => {
		const [rows] = await pool.query('SELECT id, name, type FROM dsc_special_channels');
		if (rows.length > 0) return rows;
		return false;
	}

	bot.db.setSpecialSetting = async (thingId, name, type) => {
		const [rows] = await pool.execute('REPLACE INTO dsc_special_channels (id, name, type) VALUES (?, ?, ?)', [thingId, name, type]);
		bot.db.syncSpecialSettings();
		if (rows.affectedRows > 0) return rows.affectedRows;
		return false;
	}

	bot.db.syncSpecialSettings = async () => {
		const specialSettings = await bot.db.getSpecialSettings();
		bot.specialSettings = specialSettings;
	}

	////////////////////////////////////////////////////////////////////////////////////////

	bot.db.getRegisteredAccountsCount = async () => {
		const [rows] = await pool.query('SELECT COUNT(*) AS count FROM sr_users');
		if (rows.length > 0) return rows[0].count;
		return 0;
	}


	bot.db.getPlayerData = async UID => {
		const [res] = await pool.query('SELECT * FROM sr_users WHERE id=?', [UID]);
		//console.log(res);
		if (!res || res.length == 0)
			return false;
		let licenses = [];
		if (res[0]?.pjA) licenses.push('A');
		if (res[0]?.pjB) licenses.push('B');
		if (res[0]?.pjC) licenses.push('C');
		if (res[0]?.pjL) licenses.push('L');
		let data = {
			UID: +UID,
			bankMoney: res[0]?.bank_money,
			email: res[0]?.email,
			reputation: res[0]?.reputation,
			level: res[0]?.level,
			login: res[0]?.login,
			nick: res[0]?.nick,
			money: res[0]?.money,
			licenses: licenses,
			premiumDate: res[0]?.premiumdate,
			premiumActive: res[0]?.premiumdate >= new Date(),
			IP: res[0]?.user_ip,
			serial: res[0]?.register_serial,
			accountCreationTime: res[0]?.registered
		}
		const [admRes] = await pool.query('SELECT level, visualrank FROM sr_admins WHERE serial=? LIMIT 1', [res[0].register_serial]);
		if (admRes && admRes.length > 0) {
			const lvl = admRes[0].level;
			const levels = {
				1: 'Pomocnik',
				2: 'Moderator',
				3: 'Administrator',
				4: 'CEO',
				5: 'Zastępca zarządu',
				6: 'Zarząd'
			}
			const desc = levels[lvl] || 'Nieznana ranga';
			data.admin = {
				level: admRes[0].level,
				visualrank: admRes[0].visualrank,
				desc: desc
			}
		}
		return data;
	}

	bot.db.getConnectedAccounts = async () => {
		const [rows] = await pool.query('SELECT * FROM discordCodes WHERE discord_id IS NOT NULL');
		if (rows.length > 0) return rows;
		return false;
	}

	bot.db.updateAvatar = async (discordID, avatarURL) => {
		const [rows] = await pool.execute('UPDATE discordCodes SET avatar=? WHERE discord_id=?', [avatarURL, discordID]);
		if (rows.affectedRows > 0) return true;
		return false;
	}

	bot.db.searchPlayersByName = async (name, limit = 10) => {
		if (!name) return false;
		name = name.replace(/[^\p{L}\p{N}\p{P}\p{Z}{\^\$}]/gu, '');
		name = name.replace(/\[(.*?)\]/g, '').trim();
		name = name.toLowerCase();
		const [res] = await pool.query("SELECT id, login, premiumdate > now() AS premiumActive FROM sr_users WHERE LOWER(login) LIKE CONCAT('%', ?, '%') ORDER BY hours LIMIT ?", [name, limit]);
		if (!res || res.length == 0)
			return false;
		return res; 
	}

	bot.db.getDiscordIDFromMTAUid = async UID => {
		const [res] = await pool.query('SELECT discord_id FROM discordCodes WHERE mta_uid=?', [UID]);
		if (!res || res.length == 0)
			return false;
		return res[0].discord_id;
	}

	bot.db.getMTAUIDFromDiscordID = async discordID => {
		const [res] = await pool.query('SELECT mta_uid FROM discordCodes WHERE discord_id=?', [discordID]);
		if (!res || res.length == 0)
			return false;
		return res[0].mta_uid;
	}

	bot.db.getMTAUIDFromName = async name => {
		if (!name) return false;
		name = name.replace(/[^\p{L}\p{N}\p{P}\p{Z}{\^\$}]/gu, '');
		name = name.replace(/\[(.*?)\]/g, '').trim();
		const [res] = await pool.query("SELECT id FROM sr_users WHERE login LIKE CONCAT('%', ?, '%') ORDER BY hours LIMIT 1", [name])
		if (!res || res.length == 0)
			return false;
		return res[0].id;
	}

	bot.db.getAdminsList = async () => {
		const [rows] = await pool.query('SELECT serial, sr_admins.level, id AS UID, login, discord_id FROM sr_admins JOIN sr_users ON sr_admins.serial = sr_users.register_serial LEFT JOIN discordCodes on sr_users.id = discordCodes.mta_uid ORDER BY sr_admins.level DESC;');
		if (rows.length > 0) return rows;
		return false;
	}

	///////

	bot.db.getPlayerVehiclesList = async UID => {
		const [res] = await pool.query('SELECT id, model, engine FROM sr_vehicles WHERE owner=? LIMIT 300', [UID]);
		if (!res || res.length == 0)
			return false;
		return res;
	}

	bot.db.getVehicleInfo = async ID => {
		const [res] = await pool.query('SELECT model, engine, position, parking, color, lightColor, tuning, distance AS mileage, fuel, bak AS tank, type, driveType, lastDriver, mk1, mk2, mk3, rh1 FROM sr_vehicles WHERE id=? LIMIT 1', [ID]);
		if (!res || res.length == 0)
			return false;
		const row = res[0];
		const visualTuneDB = JSON.parse(row.tuning)[0];
		let tune = { visual: [], mechanical: [] };
		console.log(tune);
		for (const elem of visualTuneDB) tune.visual.push(bot.MTA.vehicleTuneNames[elem] || elem);
		if (row.mk1) tune.mechanical.push('MK1');
		if (row.mk2) tune.mechanical.push('MK2');
		if (row.mk3) tune.mechanical.push('MK3');
		if (row.rh1) tune.mechanical.push('RH1');
		let data = {
			model: row.model,
			engine: row.engine.toFixed(1),
			position: JSON.parse(row.position)[0],
			parking: row.parking,
			color: chunk(JSON.parse(row.color)[0], 3),
			lightColor: JSON.parse(row.lightColor)[0],
			visualTuneDB,
			tune,
			mileage: row.mileage,
			fuel: row.fuel,
			tank: row.tank,
			type: row.type,
			driveType: row.driveType,
			lastDriver: row.lastDriver,

			/////////////
		
		}
		console.log(row);
		console.log(data);
		return data;
	}

	////////////////////////////////////////////////////////////////////////////////////////


	return {
		pool: pool,
		test: bot.db.test,
		getSpecialSettings: bot.db.getSpecialSettings,
		setSpecialSetting: bot.db.setSpecialSetting,
		syncSpecialSettings: bot.db.syncSpecialSettings,
		getRegisteredAccountsCount: bot.db.getRegisteredAccountsCount,
		getPlayerData: bot.db.getPlayerData,
		getConnectedAccounts: bot.db.getConnectedAccounts,
		updateAvatar: bot.db.updateAvatar,
		searchPlayersByName: bot.db.searchPlayersByName,
		getDiscordIDFromMTAUid: bot.db.getDiscordIDFromMTAUid,
		getMTAUIDFromDiscordID: bot.db.getMTAUIDFromDiscordID,
		getMTAUIDFromName: bot.db.getMTAUIDFromName,
		getAdminsList: bot.db.getAdminsList,

		getPlayerVehiclesList: bot.db.getPlayerVehiclesList,
		getVehicleInfo: bot.db.getVehicleInfo,
	};
}