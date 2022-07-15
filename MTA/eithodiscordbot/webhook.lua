--[[
	Autor: Eitho
	W tym zasobie znajdują się fragmenty kodu z mojej biblioteki do obsługi webhooków z 2018 roku.
]]
----------------------------------------------------------------------------------------------------------------------------------------------

local webhooks = {
	premiumChat = 'https://discord.com/api/webhooks/997517744901730374/3q8jvNqw5lU3BihETottJSCNn2PDNAW6_eEgDbakXIZyn2bqHCB5Wg-5RtdEb4Il1SrR'
}

-----------------------------------------------------------------------------------------------------------------------------------------------

local function tableToJSON(table)
	if (not table) then
		return false;
	end
	local json = toJSON(table);
	json = json:sub(2, -2);
	return json;
end

local function discordColor(color, color2, color3)
	if (not color) then
		return false;
	end
	if (type(color) ~= 'number') then
		local r, g, b = getColorFromString(color);
		return tocolor(r, g, b, 0);
	else
		return tocolor(color, color2, color3, 0);
	end
end

local function callback(data)
	--print(inspect(data))
end

local function sendMessageEmbed(webhook, embeds, content, author, avatar)
	-- usuniete, jednak nie wykorzystam tego
end

local function sendMessage(webhook, content, author)
	assert(webhook, 'Zły argument @ \'sendMessage\' [Nie podano webhooka do wykorzystania.]');
	assert(webhooks[webhook], 'Zły argument @ \'sendMessage\' [Nie znaleziono podanego webhooka.]');
	assert(content, 'Zły argument @ \'sendMessage\' [Nie podano treści wiadomości.]');
--	assert(content:len() > 2, 'Zły argument @ \'sendMessage\' [Wiadomość jest zbyt krótka.]');
	local sendOptions = {
		formFields = {
			content = content,
			username = author or nil
		}
	}
	return fetchRemote(webhooks[webhook], sendOptions, callback);
end


function premiumChatToDiscord(mta_uid, mta_nick, content)
	assert(mta_uid, 'Nie podano UID gracza.');
	assert(mta_nick, 'Nie podano nicku gracza.');
	assert(content, 'Nie podano treści wiadomości.');
	sendMessage('premiumChat', content, mta_nick:gsub("#%x%x%x%x%x%x","")..' ['..mta_uid..']');
end