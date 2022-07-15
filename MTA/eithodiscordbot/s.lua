function test() -- do sprawdzania połączenia z botem
	return true; 
end

function getPlayerFromUID(UID) 
	for _,v in ipairs(getElementsByType('player')) do
		if (getElementData(v, 'player:uid') == UID) then
			return v;
		end
	end
	return false;
end


function onDiscordAccountConnected(discordID, discordNick, mtaUID)
	local plr = getPlayerFromMTA(mtaUID);
	if (not plr) then return false end;
	outputChatBox('* Twoje konto zostało połączone z Discordem!', plr, 0, 255, 0); -- tu sobie mozesz zrobic jakies ladne powiadomienia
	outputChatBox('* Nazwa połączonego konta na Discordzie: '..discordNick, plr, 0, 255, 0);
end

function isPlayerOnline(UID)
	local player = getPlayerFromUID(UID);
	if (player) then
		return getElementData(player, 'id');
	else
		return false;
	end
end

function getPlayersOnlineList()
	local players = {};
	for _, player in pairs(getElementsByType('player')) do
		local tbl = {
			UID = getElementData(player, 'player:uid'),
			ID = getElementData(player, 'id'),
			nick = getPlayerName(player),
			ping = getPlayerPing(player),
			-- nie wiem mozecie sobie tu dodac cos (na przyklad co gracz teraz robi), ale trzeba bedzie tez to dodac w bocie
		}
		local admLevel = getElementData(player, 'player:level');
		if (admLevel) then
			local levels = {
				[1] = 'Pomocnik',
				[2] = 'Moderator',
				[3] = 'Administrator',
				[4] = 'CEO',
				[5] = 'Zastępca zarządu',
				[6] = 'Zarząd'
			}
			local admDesc = levels[admLevel] or 'Nieznana ranga';
			tbl.admin = {
				level = admLevel,
				desc = admDesc,
			}
		end
		table.insert(players, tbl);
	end
	return players;
end

function getPlayersCount()
	return { num = #getElementsByType('player'), max = getMaxPlayers() };
end

function getVehicleFromID(ID) 
	for _,v in ipairs(getElementsByType('vehicle')) do
		if (getElementData(v, 'vehicle:id') == ID) then
			return v;
		end
	end
	return false;
end

function getVehicleLocation(ID)
	local vehicle = getVehicleFromID(ID);
	if (not vehicle) then return false end;
	local zone1 = getElementZoneName(vehicle, true);
	local zone2 = getElementZoneName(vehicle, false);
	return zone1..', '..zone2;
end

function getVehicleInfoFromModel(modelID)
	local customVehicleNames = {
		[604] = 'zygzak mcqueen',
	}
	local name = customVehicleNames[modelID] or getVehicleNameFromModel(modelID);
	local type = getVehicleType(modelID);
	-- Automobile, Plane, Bike, Helicopter, Boat, Train, BMX
	local allowed = {
		Automobile = true,
		Plane = true,
		Bike = true,
		Helicopter = true,
		Boat = true,
		Train = true,
		BMX = true
	};
	if (not allowed[type]) then
		type = 'Automobile';
	end
	return {name = name, type = type};
end

function getPlayerLocation(UID, citiesOnly)
	local player = getPlayerFromUID(UID);
	if (not player) then return false end;
	if (not citiesOnly) then
		local zone1 = getElementZoneName(player, true);
		local zone2 = getElementZoneName(player, false);
		return zone1..', '..zone2;
	else
		return getElementZoneName(player, citiesOnly);
	end
end

function premiumChat(discordTag, message)
	for _, player in pairs(getElementsByType('player')) do
		if ((getElementData(player, 'player:premium') or getElementData(player, 'player:admin')) and not getElementData(player, 'player:pchatoff')) then
			outputChatBox("#DDDDDD[#F7E200PREMIUM#DDDDDD] "..discordTag.." #F7E200>> : #DDDDDD"..message, player, 255, 255, 255, true);
		end
	end
end
